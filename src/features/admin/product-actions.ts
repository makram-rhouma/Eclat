"use server";

import { randomUUID } from "node:crypto";
import { z } from "zod";
import { adminAction, check, type ActionState } from "@/features/admin/helpers";
import { productSchema } from "@/features/admin/product-schema";
import { EDITOR_ROLES } from "@/lib/auth";
import { createServiceClient } from "@/lib/supabase/service";
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_BYTES, MEDIA_BUCKET, placeholderTheme, sniffImageType } from "@/lib/images";

/**
 * Enregistre la fiche complète. Le produit est d'abord écrit sans changer son statut,
 * puis variantes / notes / images, et le statut demandé est appliqué en dernier :
 * le trigger BR-01 refuse alors une publication incomplète (le reste est conservé).
 * shortcut: plusieurs requêtes non transactionnelles ; passer à une RPC unique si des éditions concurrentes apparaissent.
 */
export async function saveProduct(payload: unknown): Promise<ActionState> {
  const parsed = productSchema.safeParse(payload);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Données invalides." };
  const { variants, notes, images, status, id, ...fields } = parsed.data;

  return adminAction(EDITOR_ROLES, async ({ supabase }) => {
    let productId = id;
    if (productId) {
      check(await supabase.from("products").update(fields).eq("id", productId));
    } else {
      productId = check(await supabase.from("products").insert({ ...fields, status: "draft" }).select("id").single()).id;
    }

    // Variantes : la variante par défaut est unique (index partiel) → on la réinitialise avant d'appliquer.
    const existing = check(await supabase.from("product_variants").select("id").eq("product_id", productId));
    check(await supabase.from("product_variants").update({ is_default: false }).eq("product_id", productId));
    const keep = new Set<string>();
    for (const v of variants) {
      const { id: vid, initial_stock, ...row } = v;
      if (vid && existing.some((e) => e.id === vid)) {
        keep.add(vid);
        check(await supabase.from("product_variants").update({ ...row, is_default: false }).eq("id", vid));
      } else {
        const created = check(await supabase.from("product_variants").insert({ ...row, is_default: false, product_id: productId }).select("id").single());
        keep.add(created.id);
        v.id = created.id;
        if (initial_stock > 0) {
          check(await supabase.rpc("adjust_stock", { p_variant_id: created.id, p_delta: initial_stock, p_reason: "Stock initial (création de variante)", p_type: "in" }));
        }
      }
    }
    const def = variants.find((v) => v.is_default) ?? variants[0]!;
    check(await supabase.from("product_variants").update({ is_default: true }).eq("id", def.id!));
    // Variantes retirées : supprimées si jamais commandées, sinon désactivées (historique préservé).
    for (const e of existing.filter((e) => !keep.has(e.id))) {
      const del = await supabase.from("product_variants").delete().eq("id", e.id);
      if (del.error) check(await supabase.from("product_variants").update({ is_active: false }).eq("id", e.id));
    }

    check(await supabase.from("product_notes").delete().eq("product_id", productId));
    if (notes.length) {
      check(await supabase.from("product_notes").insert(notes.map((n, i) => ({ ...n, product_id: productId, sort_order: i }))));
    }

    // Images : ordre, texte alternatif, image principale ; suppression des images retirées.
    const dbImages = check(await supabase.from("product_images").select("id, storage_path").eq("product_id", productId));
    const removed = dbImages.filter((d) => !images.some((i) => i.id === d.id));
    if (removed.length) {
      check(await supabase.from("product_images").delete().in("id", removed.map((r) => r.id)));
      const files = removed.map((r) => r.storage_path).filter((p) => !placeholderTheme(p));
      if (files.length) await supabase.storage.from(MEDIA_BUCKET).remove(files);
    }
    check(await supabase.from("product_images").update({ is_primary: false }).eq("product_id", productId));
    const primaryId = images.find((i) => i.is_primary)?.id ?? images[0]?.id;
    for (const [i, img] of images.entries()) {
      check(await supabase.from("product_images").update({ alt_text: img.alt_text, sort_order: i, is_primary: img.id === primaryId }).eq("id", img.id).eq("product_id", productId));
    }

    const statusRes = await supabase.from("products").update({ status }).eq("id", productId);
    if (statusRes.error) {
      // Fiche devenue incomplète : on repasse en brouillon pour ne jamais laisser en ligne une fiche invalide.
      check(await supabase.from("products").update({ status: "draft" }).eq("id", productId));
      return { ok: false, id: productId, error: `Enregistré en brouillon. ${statusRes.error.message.includes("IMAGE") ? "Publication impossible : ajoutez une image principale." : "Publication impossible : ajoutez une variante active avec un prix."}` };
    }
    return { ok: true, id: productId, message: status === "published" ? "Produit publié." : status === "archived" ? "Produit archivé." : "Brouillon enregistré." };
  });
}

const uploadSchema = z.object({ product_id: z.uuid(), alt_text: z.string().trim().max(200).default("") });

/** Upload validé (type réel par octets magiques, taille) vers product-media/products/{id}/{uuid}.ext. */
export async function uploadProductImage(formData: FormData): Promise<ActionState> {
  const parsed = uploadSchema.safeParse({ product_id: formData.get("product_id"), alt_text: formData.get("alt_text") ?? "" });
  const file = formData.get("file");
  if (!parsed.success || !(file instanceof File)) return { error: "Fichier ou produit invalide." };
  if (file.size === 0 || file.size > MAX_IMAGE_BYTES) return { error: "Image vide ou trop lourde (5 Mo maximum)." };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = sniffImageType(bytes);
  if (!type || !ALLOWED_IMAGE_TYPES[type]) return { error: "Format non pris en charge (JPEG, PNG, WebP ou AVIF)." };

  return adminAction(EDITOR_ROLES, async ({ supabase }) => {
    // Détourée par l'IA côté admin (fond transparent) : marquée pour l'affichage en scène 3D.
    const cutout = formData.get("cutout") === "1" && (type === "image/webp" || type === "image/png") ? ".cutout" : "";
    const path = `products/${parsed.data.product_id}/${randomUUID()}${cutout}.${ALLOWED_IMAGE_TYPES[type]}`;
    check(await supabase.storage.from(MEDIA_BUCKET).upload(path, bytes, { contentType: type, cacheControl: "31536000", upsert: false }));
    const { count } = await supabase.from("product_images").select("id", { count: "exact", head: true }).eq("product_id", parsed.data.product_id).eq("is_primary", true);
    const row = check(await supabase.from("product_images").insert({ product_id: parsed.data.product_id, storage_path: path, alt_text: parsed.data.alt_text, is_primary: !count, sort_order: 99 }).select("id").single());
    return { ok: true, id: row.id, path, message: "Image ajoutée." };
  });
}

/** Illustration locale temporaire, signalée comme telle dans l'admin, en attendant les vraies photos. */
export async function addPlaceholderImage(productId: string, theme: string): Promise<ActionState> {
  if (!z.uuid().safeParse(productId).success || !["obsidian", "amber", "ivory", "rose"].includes(theme)) return { error: "Requête invalide." };
  return adminAction(EDITOR_ROLES, async ({ supabase }) => {
    const { count } = await supabase.from("product_images").select("id", { count: "exact", head: true }).eq("product_id", productId).eq("is_primary", true);
    const path = `placeholder:${theme}`;
    const row = check(await supabase.from("product_images").insert({ product_id: productId, storage_path: path, alt_text: "Illustration temporaire du flacon", is_primary: !count, sort_order: 99 }).select("id").single());
    return { ok: true, id: row.id, path, message: "Illustration temporaire ajoutée." };
  });
}

/** Upload générique (catégories, contenu) vers product-media/{folder}/{uuid}.ext ; retourne le chemin. */
export async function uploadMedia(formData: FormData): Promise<ActionState> {
  const folder = String(formData.get("folder"));
  const file = formData.get("file");
  if (!["categories", "site"].includes(folder) || !(file instanceof File)) return { error: "Requête invalide." };
  if (file.size === 0 || file.size > MAX_IMAGE_BYTES) return { error: "Image vide ou trop lourde (5 Mo maximum)." };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = sniffImageType(bytes);
  if (!type) return { error: "Format non pris en charge (JPEG, PNG, WebP ou AVIF)." };
  let path = "";
  const res = await adminAction(EDITOR_ROLES, async ({ supabase }) => {
    path = `${folder}/${randomUUID()}.${ALLOWED_IMAGE_TYPES[type]}`;
    check(await supabase.storage.from(MEDIA_BUCKET).upload(path, bytes, { contentType: type, cacheControl: "31536000" }));
  }, false);
  return res.error ? res : { ok: true, path };
}

/**
 * Suppression définitive d'un produit jamais commandé (variantes, mouvements de stock, photos).
 * Produit déjà commandé : archivé à la place, pour garder l'historique des commandes intact.
 * Le rôle est vérifié par adminAction ; le client service contourne l'absence de droit DELETE (RLS).
 */
export async function deleteProduct(productId: string): Promise<ActionState> {
  if (!z.uuid().safeParse(productId).success) return { error: "Requête invalide." };
  return adminAction(EDITOR_ROLES, async () => {
    const db = createServiceClient();
    const variants = check(await db.from("product_variants").select("id").eq("product_id", productId));
    const ids = variants.map((v) => v.id);
    const ordered = ids.length ? `product_id.eq.${productId},variant_id.in.(${ids.join(",")})` : `product_id.eq.${productId}`;
    const { count, error } = await db.from("order_items").select("id", { count: "exact", head: true }).or(ordered);
    if (error) throw new Error(error.message);
    if (count) {
      check(await db.from("products").update({ status: "archived" }).eq("id", productId));
      return { ok: true, message: "Produit déjà commandé : archivé au lieu d’être supprimé." };
    }
    const images = check(await db.from("product_images").select("storage_path").eq("product_id", productId));
    if (ids.length) {
      check(await db.from("stock_movements").delete().in("variant_id", ids));
      check(await db.from("product_variants").delete().eq("product_id", productId));
    }
    check(await db.from("products").delete().eq("id", productId));
    const files = images.map((i) => i.storage_path).filter((p) => !placeholderTheme(p));
    if (files.length) await db.storage.from(MEDIA_BUCKET).remove(files); // fichiers orphelins sans gravité si échec
    return { ok: true, message: "Produit supprimé." };
  });
}
