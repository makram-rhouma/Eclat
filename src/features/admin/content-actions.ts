"use server";

import { z } from "zod";
import { adminAction, check, type ActionState } from "@/features/admin/helpers";
import { EDITOR_ROLES, STORE_ADMIN_ROLES } from "@/lib/auth";
import { createServiceClient } from "@/lib/supabase/service";
import { publicEnv } from "@/lib/env";

const blockSchema = z.object({
  id: z.uuid().optional().or(z.literal("").transform(() => undefined)),
  block_key: z.string().regex(/^[a-z0-9:_-]+$/),
  title: z.string().trim().max(200).optional().transform((v) => v || null),
  body: z.string().trim().max(20000).optional().transform((v) => v || null),
  image_path: z.string().max(200).optional().transform((v) => v || null),
  cta_label: z.string().trim().max(60).optional().transform((v) => v || null),
  cta_url: z.string().trim().max(200).regex(/^(\/[^\s]*|https:\/\/[^\s]+)?$/, "Lien : chemin interne (/boutique) ou https://").optional().transform((v) => v || null),
  sort_order: z.coerce.number().int().min(0).max(999).default(0),
  is_active: z.preprocess((v) => v === "on" || v === true, z.boolean()),
});

export async function saveContentBlock(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = blockSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  const { id, ...row } = parsed.data;
  return adminAction(EDITOR_ROLES, async ({ supabase }) => {
    if (id) check(await supabase.from("content_blocks").update(row).eq("id", id));
    else check(await supabase.from("content_blocks").insert(row));
    return { ok: true, message: "Contenu enregistré." };
  });
}

export async function deleteContentBlock(id: string): Promise<ActionState> {
  if (!z.uuid().safeParse(id).success) return { error: "Requête invalide." };
  return adminAction(EDITOR_ROLES, async ({ supabase }) => {
    check(await supabase.from("content_blocks").delete().eq("id", id));
  });
}

// Paramètres boutique (owner/admin) ---------------------------------------------
const https = z.string().trim().max(200).refine((v) => !v || v.startsWith("https://"), "Lien https:// requis.");
const storeSchema = z.object({
  name: z.string().trim().min(2).max(80),
  tagline: z.string().trim().max(120),
  phone: z.string().trim().max(30),
  whatsapp: z.string().trim().max(20).regex(/^\d*$/, "WhatsApp : chiffres uniquement, format international sans + (ex. 216XXXXXXXX)."),
  email: z.union([z.literal(""), z.email("Email invalide.")]),
  address: z.string().trim().max(200),
  hours: z.string().trim().max(200),
  instagram: https,
  facebook: https,
  tiktok: https,
});

async function saveSetting(key: string, value: unknown, isPublic = true) {
  return adminAction(STORE_ADMIN_ROLES, async ({ supabase, userId }) => {
    check(await supabase.from("site_settings").upsert({ key, value_json: value as never, is_public: isPublic, updated_by: userId }));
    return { ok: true, message: "Paramètres enregistrés." };
  });
}

export async function saveStoreSettings(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = storeSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  return saveSetting("store", parsed.data);
}

export async function saveAnnouncement(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = z.object({ enabled: z.preprocess((v) => v === "on", z.boolean()), text: z.string().trim().max(160) }).safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  return saveSetting("announcement", parsed.data);
}

export async function saveBenefits(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const items = String(formData.get("items") ?? "").split("\n").map((s) => s.trim()).filter(Boolean).slice(0, 4);
  if (items.some((i) => i.length > 60)) return { error: "60 caractères maximum par bénéfice." };
  return saveSetting("benefits", { enabled: formData.get("enabled") === "on", items });
}

// Équipe (owner) ---------------------------------------------------------------
const ROLES = ["owner", "admin", "manager", "fulfillment", "customer"] as const;

export async function setUserRole(userId: string, role: string): Promise<ActionState> {
  const parsed = z.object({ userId: z.uuid(), role: z.enum(ROLES) }).safeParse({ userId, role });
  if (!parsed.success) return { error: "Requête invalide." };
  return adminAction(["owner"], async ({ supabase }) => {
    check(await supabase.rpc("set_user_role", { p_user_id: parsed.data.userId, p_role: parsed.data.role }));
    return { ok: true, message: "Rôle mis à jour." };
  }, false);
}

/** Invitation par email (aucune inscription publique) : le compte est créé "customer", le rôle est attribué ensuite. */
export async function inviteTeamMember(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = z.object({ email: z.email("Email invalide.") }).safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  return adminAction(["owner"], async () => {
    const { error } = await createServiceClient().auth.admin.inviteUserByEmail(parsed.data.email, {
      redirectTo: `${publicEnv.siteUrl}/admin/auth/callback?next=/admin/reinitialiser`,
    });
    if (error) throw new Error(error.message);
    return { ok: true, message: "Invitation envoyée. Attribuez ensuite un rôle dans la liste." };
  }, false);
}
