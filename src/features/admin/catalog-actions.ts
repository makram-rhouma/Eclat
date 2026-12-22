"use server";

import { z } from "zod";
import { adminAction, check, type ActionState } from "@/features/admin/helpers";
import { EDITOR_ROLES, STAFF_ROLES } from "@/lib/auth";

const fd = (formData: FormData) => Object.fromEntries(formData);
const money = z.coerce.number().min(0).max(99999).multipleOf(0.001);
const optMoney = z.preprocess((v) => (v === "" || v === null ? null : v), money.positive().nullable());
// datetime-local sans fuseau → heure de Tunis (UTC+1, sans heure d'été).
const optDate = z.preprocess((v) => (v ? `${String(v).slice(0, 16)}:00+01:00` : null), z.iso.datetime({ offset: true }).nullable());

// Stock -------------------------------------------------------------------------
const stockSchema = z.object({
  variant_id: z.uuid(),
  delta: z.coerce.number().int().refine((n) => n !== 0, "La variation doit être non nulle."),
  type: z.enum(["in", "out", "correction", "return"]),
  reason: z.string().trim().min(3, "Raison obligatoire (3 caractères min.).").max(200),
});

export async function adjustStock(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = stockSchema.safeParse(fd(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  const { variant_id, delta, type, reason } = parsed.data;
  // Sens imposé par le type : entrée/retour = positif, sortie = négatif ; correction = signe saisi.
  const signed = type === "out" ? -Math.abs(delta) : type === "correction" ? delta : Math.abs(delta);
  return adminAction(STAFF_ROLES, async ({ supabase }) => {
    const qty = check(await supabase.rpc("adjust_stock", { p_variant_id: variant_id, p_delta: signed, p_reason: reason, p_type: type }));
    return { ok: true, message: `Stock mis à jour : ${qty}.` };
  });
}

// Catégories -------------------------------------------------------------------
const categorySchema = z.object({
  id: z.uuid().optional(),
  name: z.string().trim().min(2).max(60),
  slug: z.string().trim().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Slug invalide."),
  description: z.string().trim().max(300).optional().transform((v) => v || null),
  theme: z.enum(["obsidian", "amber", "ivory", "rose"]),
  sort_order: z.coerce.number().int().min(0).max(999),
  is_active: z.preprocess((v) => v === "on" || v === true, z.boolean()),
  image_path: z.string().max(200).optional().transform((v) => v || null),
});

export async function saveCategory(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = categorySchema.safeParse(fd(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  const { id, ...row } = parsed.data;
  return adminAction(EDITOR_ROLES, async ({ supabase }) => {
    if (id) check(await supabase.from("categories").update(row).eq("id", id));
    else check(await supabase.from("categories").insert(row));
    return { ok: true, message: "Catégorie enregistrée." };
  });
}

export async function setCategoryTheme(id: string, theme: string): Promise<ActionState> {
  const parsed = z.object({ id: z.uuid(), theme: z.enum(["obsidian", "amber", "ivory", "rose"]) }).safeParse({ id, theme });
  if (!parsed.success) return { error: "Requête invalide." };
  return adminAction(EDITOR_ROLES, async ({ supabase }) => {
    check(await supabase.from("categories").update({ theme: parsed.data.theme }).eq("id", parsed.data.id));
    return { ok: true, message: "Ambiance enregistrée." };
  });
}

// Promotions -------------------------------------------------------------------
const couponSchema = z
  .object({
    code: z.string().trim().toUpperCase().regex(/^[A-Z0-9_-]{3,32}$/, "Code : 3 à 32 caractères (A-Z, 0-9, - _)."),
    discount_type: z.enum(["percent", "fixed"]),
    discount_value: z.coerce.number().min(0, "Valeur ≥ 0.").multipleOf(0.001),
    free_shipping: z.preprocess((v) => v === "on" || v === true, z.boolean()),
    minimum_order_tnd: money.default(0),
    starts_at: optDate,
    ends_at: optDate,
    usage_limit: z.preprocess((v) => (v === "" ? null : v), z.coerce.number().int().positive().nullable()),
  })
  .refine((c) => c.discount_value > 0 || c.free_shipping, { message: "Indiquez une remise ou cochez « Livraison offerte »." })
  .refine((c) => c.discount_type !== "percent" || c.discount_value <= 100, { message: "Un pourcentage ne peut pas dépasser 100." })
  .refine((c) => !c.starts_at || !c.ends_at || c.ends_at > c.starts_at, { message: "La date de fin doit suivre la date de début." });

export async function createCoupon(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = couponSchema.safeParse(fd(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  return adminAction(EDITOR_ROLES, async ({ supabase }) => {
    // Champ omis quand décoché : la création reste possible avant la migration « livraison offerte ».
    const { free_shipping, ...rest } = parsed.data;
    check(await supabase.from("coupons").insert(free_shipping ? parsed.data : rest));
    return { ok: true, message: `Code ${parsed.data.code} créé.` };
  });
}

export async function toggleCoupon(id: string, active: boolean): Promise<ActionState> {
  if (!z.uuid().safeParse(id).success) return { error: "Requête invalide." };
  return adminAction(EDITOR_ROLES, async ({ supabase }) => {
    check(await supabase.from("coupons").update({ is_active: active }).eq("id", id));
  });
}

export async function deleteCoupon(id: string): Promise<ActionState> {
  if (!z.uuid().safeParse(id).success) return { error: "Requête invalide." };
  return adminAction(EDITOR_ROLES, async ({ supabase }) => {
    check(await supabase.from("coupons").delete().eq("id", id));
    return { ok: true, message: "Code supprimé." };
  });
}

// Livraison --------------------------------------------------------------------
const zoneSchema = z.object({
  id: z.uuid(),
  fee_tnd: money,
  free_from_tnd: optMoney,
  eta_text: z.string().trim().max(80).optional().transform((v) => v || null),
  is_active: z.boolean(),
});

export async function saveShippingZones(zones: unknown): Promise<ActionState> {
  const parsed = z.array(zoneSchema).max(500).safeParse(zones);
  if (!parsed.success) return { error: `Valeur invalide : ${parsed.error.issues[0]?.message}` };
  return adminAction(EDITOR_ROLES, async ({ supabase }) => {
    for (const { id, ...row } of parsed.data) check(await supabase.from("shipping_zones").update(row).eq("id", id));
    return { ok: true, message: "Tarifs de livraison enregistrés." };
  });
}
