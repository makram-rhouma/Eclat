import { z } from "zod";
import { BOTTLE_COLOR_KEYS } from "@/lib/bottle";

// Messages = codes d'erreur, traduits côté interface via t.errors[code].

// Mobiles et fixes tunisiens : 8 chiffres, premier chiffre 2–9. Accepte +216 / 00216 et les séparateurs.
// Pour changer la règle, modifier ce motif ET celui de place_guest_order (SQL).
export const TN_PHONE_PATTERN = /^[2-9]\d{7}$/;

export function normalizeTunisianPhone(input: string): string | null {
  let digits = input.replace(/[\s.\-()]/g, "");
  if (digits.startsWith("+216")) digits = digits.slice(4);
  else if (digits.startsWith("00216")) digits = digits.slice(5);
  else if (digits.length === 11 && digits.startsWith("216")) digits = digits.slice(3);
  return TN_PHONE_PATTERN.test(digits) ? digits : null;
}

export const phoneSchema = z
  .string()
  .trim()
  .transform((v, ctx) => {
    const n = normalizeTunisianPhone(v);
    if (!n) {
      ctx.addIssue({ code: "custom", message: "INVALID_PHONE" });
      return z.NEVER;
    }
    return n;
  });

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, "TOO_LONG")
    .optional()
    .transform((v) => (v ? v : undefined));

export const cartItemSchema = z.object({
  variant_id: z.uuid(),
  quantity: z.coerce.number().int().min(1, "INVALID_QUANTITY").max(20, "INVALID_QUANTITY"),
  bottle_color: z.enum(BOTTLE_COLOR_KEYS, "INVALID_COLOR").optional(),
});
export const cartItemsSchema = z.array(cartItemSchema).min(1, "EMPTY_CART").max(30, "TOO_MANY_LINES");

export const checkoutSchema = z.object({
  idempotency_key: z.uuid(),
  customer_name: z.string().trim().min(3, "INVALID_NAME").max(120, "TOO_LONG"),
  phone: phoneSchema,
  email: z.union([z.literal(""), z.email("INVALID_EMAIL").max(160, "TOO_LONG")]).optional().transform((v) => v || undefined),
  governorate: z.string().trim().min(2, "GOVERNORATE_REQUIRED").max(60),
  delegation: optionalText(80),
  address: z.string().trim().min(8, "INVALID_ADDRESS").max(300, "TOO_LONG"),
  landmark: optionalText(200),
  customer_note: optionalText(500),
  coupon_code: optionalText(32),
  accept_terms: z.literal("on", { message: "TERMS_REQUIRED" }),
  items: cartItemsSchema,
});
export type CheckoutInput = z.infer<typeof checkoutSchema>;

export const trackingSchema = z.object({
  reference: z.string().trim().toUpperCase().regex(/^EC\d{6}-\d{4,}$/, "INVALID_REFERENCE"),
  phone: phoneSchema,
});

export const newsletterSchema = z.object({
  email: z.email("INVALID_EMAIL").max(160, "TOO_LONG"),
  consent: z.literal("on", { message: "CONSENT_REQUIRED" }),
});

export function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** Premier message d'erreur par champ, pour l'affichage sous chaque input. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}
