import type { ProductCardData } from "@/components/storefront/ProductCard";
import { defaultVariant, primaryImage, type CatalogProduct } from "@/lib/catalog";

const NEW_DAYS = 30;

/** Données sérialisables minimales envoyées au client pour une carte produit. */
export function toCard(p: CatalogProduct, now = Date.now()): ProductCardData {
  const v = defaultVariant(p)!;
  const primary = primaryImage(p);
  const second = p.images.filter((i) => i.id !== primary?.id && !i.storage_path.startsWith("placeholder:")).sort((a, b) => a.sort_order - b.sort_order)[0];
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    gender: p.gender,
    scent_family: p.scent_family,
    theme: p.theme,
    is_featured: p.is_featured,
    created_at: p.created_at,
    defaultVariant: { id: v.id, volume_ml: v.volume_ml, price_tnd: v.price_tnd, compare_at_price_tnd: v.compare_at_price_tnd, stock_qty: v.stock_qty },
    variantCount: p.variants.length,
    image: primary ? { storage_path: primary.storage_path, alt_text: primary.alt_text } : null,
    hoverImage: second ? { storage_path: second.storage_path, alt_text: second.alt_text } : null,
    isNew: now - new Date(p.created_at).getTime() < NEW_DAYS * 86_400_000,
  };
}
