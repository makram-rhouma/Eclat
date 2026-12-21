"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Plus } from "lucide-react";
import { ProductImage } from "@/components/brand/ProductImage";
import { PriceDisplay } from "@/components/storefront/ProductBits";
import { useCart } from "@/features/cart/CartProvider";
import { defaultBottleColor } from "@/lib/bottle";
import type { CatalogProduct } from "@/lib/catalog";
import { useI18n } from "@/i18n/client";
import { fmt } from "@/i18n/config";

export type ProductCardData = Pick<CatalogProduct, "id" | "name" | "slug" | "gender" | "scent_family" | "theme" | "is_featured" | "created_at"> & {
  defaultVariant: { id: string; volume_ml: number | null; price_tnd: number; compare_at_price_tnd: number | null; stock_qty: number };
  variantCount: number;
  image: { storage_path: string; alt_text: string } | null;
  hoverImage: { storage_path: string; alt_text: string } | null;
  isNew: boolean;
};

export function ProductCard({ product, priority = false }: { product: ProductCardData; priority?: boolean }) {
  const { t } = useI18n();
  const { add } = useCart();
  // Ajout rapide : flacon dans la couleur affichée (ambiance du produit) ; personnalisation sur la fiche produit.
  const color = defaultBottleColor(product.theme);
  const [added, setAdded] = useState(false);
  const v = product.defaultVariant;
  const outOfStock = v.stock_qty <= 0;
  const meta = [product.gender && t.product.gender[product.gender], product.scent_family, v.volume_ml && `${v.volume_ml} ml`].filter(Boolean).join(" · ");

  return (
    <article className="group relative flex flex-col" data-testid="product-card">
      <Link href={`/parfum/${product.slug}`} className="relative block aspect-[4/5] overflow-hidden rounded-3xl border border-line bg-surface shadow-[0_24px_50px_-30px_rgba(0,0,0,0.45)] transition-[transform,box-shadow] duration-500 ease-(--ease-lux) [@media(hover:hover)]:group-hover:-translate-y-1.5 [@media(hover:hover)]:group-hover:shadow-[0_40px_70px_-30px_color-mix(in_oklab,var(--color-gold)_55%,transparent)]" aria-label={product.name}>
        <div className="absolute inset-0 transition-transform duration-700 ease-(--ease-lux) [@media(hover:hover)]:group-hover:scale-[1.04]">
          <ProductImage path={product.image?.storage_path} alt={product.image?.alt_text || product.name} theme={product.theme} priority={priority} />
        </div>
        {product.hoverImage && (
          <div className="absolute inset-0 opacity-0 transition-opacity duration-300 [@media(hover:hover)]:group-hover:opacity-100">
            <ProductImage path={product.hoverImage.storage_path} alt={product.hoverImage.alt_text || product.name} theme={product.theme} />
          </div>
        )}
        <div className="absolute top-3 start-3 flex flex-col gap-1.5">
          {product.isNew && <span className="glass rounded-full px-2.5 py-1 text-[0.65rem] font-semibold tracking-widest uppercase">{t.product.new}</span>}
          {outOfStock && <span className="rounded-full bg-obsidian/85 px-2.5 py-1 text-[0.65rem] font-semibold tracking-widest text-ivory uppercase">{t.product.soldOut}</span>}
        </div>
      </Link>
      <div className="mt-4 flex items-start justify-between gap-3 px-1">
        <div className="min-w-0">
          <h3 className="font-display text-xl leading-tight sm:text-2xl">
            <Link href={`/parfum/${product.slug}`} className="transition-colors hover:text-amber">{product.name}</Link>
          </h3>
          {meta && <p className="mt-0.5 truncate text-xs text-muted">{meta}</p>}
          <div className="mt-1.5">
            <PriceDisplay price={v.price_tnd} compareAt={v.compare_at_price_tnd} from={product.variantCount > 1} />
          </div>
        </div>
        <button
          type="button"
          disabled={outOfStock}
          onClick={() => {
            add({ variantId: v.id, slug: product.slug, name: product.name, volumeMl: v.volume_ml, unitPriceTnd: v.price_tnd, theme: product.theme, imagePath: product.image?.storage_path ?? null, maxQty: v.stock_qty, color }, 1);
            setAdded(true);
            setTimeout(() => setAdded(false), 1400);
          }}
          className="grid size-11 shrink-0 place-items-center rounded-full bg-fg text-bg transition-all duration-300 hover:scale-110 hover:bg-gold hover:text-obsidian disabled:cursor-not-allowed disabled:opacity-30"
          aria-label={outOfStock ? fmt(t.product.soldOutAria, { name: product.name }) : fmt(t.product.addAria, { name: `${product.name}${v.volume_ml ? ` ${v.volume_ml} ml` : ""}` })}
        >
          {added ? <Check className="size-4" /> : <Plus className="size-4" />}
        </button>
      </div>
    </article>
  );
}
