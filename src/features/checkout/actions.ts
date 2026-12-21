"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/service";
import { rateLimit } from "@/lib/security";
import { cartItemsSchema, checkoutSchema, fieldErrors, newsletterSchema, trackingSchema } from "@/lib/validation";
import { errorCode } from "@/lib/orders";
import { sendOrderConfirmationEmail } from "@/features/checkout/email";

export type Quote = {
  lines: {
    variant_id: string;
    quantity: number;
    available: boolean;
    stock_qty: number;
    unit_price_tnd: number | null;
    compare_at_price_tnd: number | null;
    line_total_tnd: number | null;
    product_name: string | null;
    product_slug: string | null;
    theme: "obsidian" | "amber" | "ivory" | "rose" | null;
    volume_ml: number | null;
    image_path: string | null;
  }[];
  subtotal_tnd: number;
  discount_tnd: number;
  shipping_fee_tnd: number;
  total_tnd: number;
  coupon_code: string | null;
  coupon_error: string | null;
  coupon_minimum_tnd: number | null;
  shipping_error: string | null;
  free_from_tnd: number | null;
  eta_text: string | null;
};

/** Les erreurs sont des codes (voir t.errors) ; la boutique les traduit dans la langue choisie. */
export type QuoteResult = { ok: true; quote: Quote; couponError: string | null } | { ok: false; error: string };

/** Devis calculé par la base (prix, stock, coupon, livraison) — le navigateur n'envoie que des identifiants et quantités. */
export async function quoteCart(input: { items: { variant_id: string; quantity: number; bottle_color?: string }[]; governorate?: string; coupon?: string }): Promise<QuoteResult> {
  const parsed = z
    .object({ items: cartItemsSchema, governorate: z.string().max(60).optional(), coupon: z.string().trim().max(32).optional() })
    .safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "INVALID_CART" };
  if (!(await rateLimit("quote", 120, 60))) return { ok: false, error: "RATE_LIMIT" };

  const { data, error } = await createServiceClient().rpc("quote_cart", {
    p_items: parsed.data.items,
    p_governorate: parsed.data.governorate ?? "",
    p_coupon_code: parsed.data.coupon ?? "",
  });
  if (error) return { ok: false, error: errorCode(error.message) ?? "GENERIC" };
  const quote = data as unknown as Quote;
  return { ok: true, quote, couponError: quote.coupon_error ? (errorCode(quote.coupon_error) ?? "COUPON_INVALID") : null };
}

export type CheckoutState = { values?: Record<string, string>; error?: string; fields?: Record<string, string>; stockIssues?: { variant_id: string; name: string; available: number }[] };

export async function placeOrder(_prev: CheckoutState, formData: FormData): Promise<CheckoutState> {
  let items: unknown = [];
  try {
    items = JSON.parse(String(formData.get("items") ?? "[]"));
  } catch {
    return { error: "INVALID_CART" };
  }
  const parsed = checkoutSchema.safeParse({ ...Object.fromEntries(formData), items });
  // Valeurs renvoyées pour re-remplir le formulaire (React réinitialise les champs après une action).
  const values = Object.fromEntries(["customer_name", "phone", "email", "governorate", "delegation", "address", "landmark", "customer_note"].map((k) => [k, String(formData.get(k) ?? "")]));
  if (!parsed.success) return { values, error: "CHECK_FIELDS", fields: fieldErrors(parsed.error) };

  if (!(await rateLimit("checkout", 8, 600))) {
    return { values, error: "RATE_LIMIT" };
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- consentement validé, non transmis à la base
  const { accept_terms, ...order } = parsed.data;
  const { data, error } = await createServiceClient().rpc("place_guest_order", { p_order: order });
  if (error) {
    if (error.message.includes("INSUFFICIENT_STOCK")) {
      let stockIssues: CheckoutState["stockIssues"] = [];
      try {
        stockIssues = JSON.parse(error.details ?? "[]");
      } catch {}
      return { values, error: "INSUFFICIENT_STOCK", stockIssues };
    }
    console.error("place_guest_order", error.code, error.message);
    return { values, error: errorCode(error.message) ?? "ORDER_FAILED" };
  }

  const result = data as { reference: string; total_tnd: number; duplicate: boolean };
  // Le récapitulatif n'est affiché qu'au navigateur qui a passé la commande.
  (await cookies()).set("eclat_last_order", result.reference, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 60 * 60 * 24, path: "/" });

  if (!result.duplicate && order.email) {
    await sendOrderConfirmationEmail(order.email, result.reference, result.total_tnd).catch((e) => console.error("email", e));
  }
  redirect(`/commande/confirmation/${encodeURIComponent(result.reference)}`);
}

export type TrackingResult = {
  error?: string;
  order?: { reference: string; status: string; created_at: string; total_tnd: number; item_count: number; history: { status: string; at: string }[] };
};

export async function trackOrder(_prev: TrackingResult, formData: FormData): Promise<TrackingResult> {
  const parsed = trackingSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  if (!(await rateLimit("track", 10, 600))) return { error: "RATE_LIMIT" };
  const { data, error } = await createServiceClient().rpc("track_order", { p_reference: parsed.data.reference, p_phone: parsed.data.phone });
  if (error) return { error: errorCode(error.message) ?? "GENERIC" };
  // Message identique si la référence existe ou non : pas d'énumération possible.
  if (!data) return { error: "NOT_FOUND_ORDER" };
  return { order: data as unknown as TrackingResult["order"] };
}

export type NewsletterState = { ok?: boolean; error?: string };

export async function subscribeNewsletter(_prev: NewsletterState, formData: FormData): Promise<NewsletterState> {
  const parsed = newsletterSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  if (!(await rateLimit("newsletter", 5, 3600))) return { error: "RATE_LIMIT" };
  const { error } = await createServiceClient()
    .from("newsletter_subscribers")
    .upsert({ email: parsed.data.email.toLowerCase(), status: "subscribed", consent_at: new Date().toISOString() }, { onConflict: "email" });
  if (error) return { error: "NEWSLETTER_FAILED" };
  return { ok: true };
}
