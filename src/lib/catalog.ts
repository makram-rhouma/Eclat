import "server-only";
import { cache } from "react";
import { createPublicClient } from "@/lib/supabase/public";
import type { Database } from "@/types/database";

type Tables = Database["public"]["Tables"];
export type Variant = Pick<Tables["product_variants"]["Row"], "id" | "volume_ml" | "sku" | "price_tnd" | "compare_at_price_tnd" | "stock_qty" | "is_default" | "low_stock_threshold">;
export type ProductImage = Pick<Tables["product_images"]["Row"], "id" | "storage_path" | "alt_text" | "is_primary" | "sort_order">;
export type CatalogProduct = Pick<
  Tables["products"]["Row"],
  "id" | "name" | "slug" | "short_description" | "gender" | "product_type" | "scent_family" | "theme" | "is_featured" | "created_at"
> & {
  category: { slug: string; name: string } | null;
  variants: Variant[];
  images: ProductImage[];
};

const CARD_SELECT =
  "id, name, slug, short_description, gender, product_type, scent_family, theme, is_featured, created_at, category:categories(slug, name), variants:product_variants(id, volume_ml, sku, price_tnd, compare_at_price_tnd, stock_qty, is_default, low_stock_threshold), images:product_images(id, storage_path, alt_text, is_primary, sort_order)";

export type CatalogFilters = {
  q?: string;
  collection?: string;
  family?: string;
  min?: number;
  max?: number;
  dispo?: boolean;
  volume?: number;
  tri?: "nouveautes" | "prix-asc" | "prix-desc";
};

export function defaultVariant(p: Pick<CatalogProduct, "variants">): Variant | undefined {
  return p.variants.find((v) => v.is_default) ?? [...p.variants].sort((a, b) => a.price_tnd - b.price_tnd)[0];
}
export function primaryImage(p: Pick<CatalogProduct, "images">): ProductImage | undefined {
  return p.images.find((i) => i.is_primary) ?? [...p.images].sort((a, b) => a.sort_order - b.sort_order)[0];
}
export function minPrice(p: Pick<CatalogProduct, "variants">): number {
  return Math.min(...p.variants.map((v) => v.price_tnd));
}

/**
 * Le catalogue d'une petite boutique tient en une requête ; filtres et tri sont appliqués ici.
 * shortcut: filtrage en mémoire, passer à des filtres SQL + pagination serveur au-delà de ~500 produits.
 */
export const getCatalog = cache(async (): Promise<CatalogProduct[]> => {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("products")
    .select(CARD_SELECT)
    .eq("status", "published")
    .eq("product_variants.is_active", true)
    .order("created_at", { ascending: false });
  if (error) throw new Error(`Catalogue indisponible : ${error.message}`);
  return (data as unknown as CatalogProduct[]).filter((p) => p.variants.length > 0);
});

const normalize = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function filterCatalog(products: CatalogProduct[], f: CatalogFilters, notesIndex?: Map<string, string>): CatalogProduct[] {
  const q = f.q ? normalize(f.q) : "";
  const out = products.filter((p) => {
    if (f.collection && p.category?.slug !== f.collection) return false;
    if (f.family && p.scent_family !== f.family) return false;
    if (f.dispo && !p.variants.some((v) => v.stock_qty > 0)) return false;
    if (f.volume && !p.variants.some((v) => v.volume_ml === f.volume)) return false;
    const price = minPrice(p);
    if (f.min !== undefined && price < f.min) return false;
    if (f.max !== undefined && price > f.max) return false;
    if (q) {
      const hay = normalize([p.name, p.short_description, p.scent_family, p.category?.name, notesIndex?.get(p.id)].filter(Boolean).join(" "));
      if (!q.split(/\s+/).every((word) => hay.includes(word))) return false;
    }
    return true;
  });
  if (f.tri === "prix-asc") out.sort((a, b) => minPrice(a) - minPrice(b));
  else if (f.tri === "prix-desc") out.sort((a, b) => minPrice(b) - minPrice(a));
  return out;
}

/** Notes olfactives indexées par produit (recherche par note). */
export const getNotesIndex = cache(async () => {
  const supabase = createPublicClient();
  const { data } = await supabase.from("product_notes").select("product_id, note_name");
  const index = new Map<string, string>();
  for (const n of data ?? []) index.set(n.product_id, `${index.get(n.product_id) ?? ""} ${n.note_name}`);
  return index;
});

export const getProductBySlug = cache(async (slug: string) => {
  const supabase = createPublicClient();
  const { data } = await supabase
    .from("products")
    .select(`${CARD_SELECT}, description, inspiration_profile, seo_title, seo_description, category_id, notes:product_notes(note_type, note_name, sort_order)`)
    .eq("slug", slug)
    .eq("status", "published")
    .eq("product_variants.is_active", true)
    .maybeSingle();
  return data as
    | (CatalogProduct & {
        description: string | null;
        inspiration_profile: string | null;
        seo_title: string | null;
        seo_description: string | null;
        category_id: string | null;
        notes: { note_type: "top" | "heart" | "base"; note_name: string; sort_order: number }[];
      })
    | null;
});

export const getCategories = cache(async () => {
  const supabase = createPublicClient();
  const { data } = await supabase.from("categories").select("id, name, slug, description, image_path, theme").eq("is_active", true).order("sort_order");
  return data ?? [];
});

export const getApprovedReviews = cache(async (productId: string) => {
  const supabase = createPublicClient();
  const { data } = await supabase
    .from("reviews")
    .select("id, display_name, rating, body, created_at")
    .eq("product_id", productId)
    .eq("status", "approved")
    .order("created_at", { ascending: false })
    .limit(10);
  return data ?? [];
});
