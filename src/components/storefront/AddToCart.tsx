"use client";

import { useState } from "react";
import { Check, MessageCircle, ShoppingBag } from "lucide-react";
import { useCart } from "@/features/cart/CartProvider";
import { useBottleColor } from "@/features/cart/bottleColor";
import { QuantityStepper } from "@/components/storefront/CartItem";
import { PriceDisplay, StockBadge } from "@/components/storefront/ProductBits";
import { BottleSwatches } from "@/components/storefront/BottleSwatches";
import { defaultBottleColor } from "@/lib/bottle";
import type { Variant } from "@/lib/catalog";
import type { ProductTheme } from "@/lib/images";
import { useI18n } from "@/i18n/client";

type Props = {
  product: { name: string; slug: string; theme: ProductTheme; imagePath: string | null };
  variants: Variant[];
  initialVariantId: string;
  whatsappHref: string | null;
};

export function AddToCart({ product, variants, initialVariantId, whatsappHref }: Props) {
  const { t } = useI18n();
  const { add } = useCart();
  const [color, setColor] = useBottleColor(defaultBottleColor(product.theme));
  const [variantId, setVariantId] = useState(initialVariantId);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const v = variants.find((x) => x.id === variantId) ?? variants[0]!;
  const outOfStock = v.stock_qty <= 0;

  const onAdd = () => {
    add({ variantId: v.id, slug: product.slug, name: product.name, volumeMl: v.volume_ml, unitPriceTnd: v.price_tnd, theme: product.theme, imagePath: product.imagePath, maxQty: v.stock_qty, color }, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  };

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PriceDisplay price={v.price_tnd} compareAt={v.compare_at_price_tnd} size="lg" />
        <StockBadge qty={v.stock_qty} threshold={v.low_stock_threshold} />
      </div>

      <fieldset className="glass rounded-3xl p-5">
        <legend className="sr-only">{t.bottle.color}</legend>
        <p className="label">
          {t.bottle.color} : <span className="text-amber">{t.bottle.colors[color]}</span>
        </p>
        <BottleSwatches value={color} onChange={setColor} />
      </fieldset>

      {variants.length > 1 && (
        <fieldset>
          <legend className="label">{t.product.format}</legend>
          <div className="flex flex-wrap gap-2">
            {variants.map((opt) => (
              <label key={opt.id} className={`relative flex min-h-11 cursor-pointer items-center rounded-full border px-5 text-sm transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-gold ${opt.id === v.id ? "border-fg bg-fg text-bg" : "border-line bg-surface hover:border-fg/40"} ${opt.stock_qty <= 0 ? "opacity-50" : ""}`}>
                <input type="radio" name="variant" value={opt.id} checked={opt.id === v.id} onChange={() => { setVariantId(opt.id); setQty(1); }} className="sr-only" />
                {opt.volume_ml ? `${opt.volume_ml} ml` : t.product.standard}
                {opt.stock_qty <= 0 && <span className="ms-1.5 text-xs">({t.product.soldOutShort})</span>}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {/* Barre d'achat : fixe en bas sur mobile. */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-line bg-bg/90 p-3 backdrop-blur-xl sm:static sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none">
        {!outOfStock && <QuantityStepper value={qty} max={v.stock_qty} onChange={setQty} label={product.name} />}
        <button type="button" onClick={onAdd} disabled={outOfStock} className="btn-gold flex-1 sm:flex-none sm:px-10" data-testid="add-to-cart">
          {outOfStock ? t.product.unavailable : added ? <><Check className="size-4" /> {t.product.added}</> : <><ShoppingBag className="size-4" /> {t.product.add}</>}
        </button>
      </div>

      {whatsappHref && (
        <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="btn-ghost w-full sm:w-auto">
          <MessageCircle className="size-4" /> {t.product.whatsapp}
        </a>
      )}
    </div>
  );
}
