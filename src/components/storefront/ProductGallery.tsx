"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Maximize2, X } from "lucide-react";
import { ProductImage } from "@/components/brand/ProductImage";
import { placeholderTheme, type ProductTheme } from "@/lib/images";
import { Bottle3D } from "@/components/brand/Bottle3D";
import { useBottleColor } from "@/features/cart/bottleColor";
import { defaultBottleColor } from "@/lib/bottle";
import { useI18n } from "@/i18n/client";
import { fmt } from "@/i18n/config";

type Img = { id: string; storage_path: string; alt_text: string };

export function ProductGallery({ images, name, theme }: { images: Img[]; name: string; theme: ProductTheme }) {
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(false);
  const { t } = useI18n();
  const [color] = useBottleColor(defaultBottleColor(theme));
  const current = images[index];
  // Sans vraie photo : flacon 3D interactif dans la couleur choisie.
  const is3d = !current || !!placeholderTheme(current.storage_path);

  return (
    <div className="flex flex-col gap-3 lg:sticky lg:top-28">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-line bg-[radial-gradient(ellipse_at_50%_30%,color-mix(in_oklab,var(--color-gold)_25%,var(--color-surface)),var(--color-bg)_75%)]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={current?.id ?? "none"} className="absolute inset-0" initial={{ opacity: 0, scale: 1.02 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
            {is3d ? (
              <div className="@container grid h-full place-items-center"><Bottle3D color={color} className="text-[4.6cqw]" /></div>
            ) : (
              <ProductImage path={current.storage_path} alt={current.alt_text || name} theme={theme} priority sizes="(max-width: 1024px) 100vw, 50vw" />
            )}
          </motion.div>
        </AnimatePresence>
        {!is3d && (
          <button type="button" onClick={() => setZoom(true)} className="absolute end-3 bottom-3 grid size-11 place-items-center rounded-full bg-ivory/90 text-obsidian shadow hover:bg-ivory" aria-label={t.product.zoom}>
            <Maximize2 className="size-4" />
          </button>
        )}
      </div>
      {images.length > 1 && (
        <ul className="flex gap-2 overflow-x-auto" aria-label={t.product.thumbs}>
          {images.map((img, i) => (
            <li key={img.id}>
              <button type="button" onClick={() => setIndex(i)} aria-label={fmt(t.product.image, { n: i + 1 })} aria-current={i === index} className={`relative block h-24 w-20 overflow-hidden rounded-2xl border-2 bg-surface transition-colors ${i === index ? "border-gold" : "border-transparent opacity-70 hover:opacity-100"}`}>
                <ProductImage path={img.storage_path} alt="" theme={theme} sizes="80px" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <AnimatePresence>
        {zoom && (
          <motion.div role="dialog" aria-modal="true" aria-label={fmt(t.product.zoomed, { name })} className="fixed inset-0 z-[60] grid place-items-center bg-obsidian/95 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setZoom(false)} onKeyDown={(e) => e.key === "Escape" && setZoom(false)}>
            <div className="relative aspect-[4/5] h-[min(88vh,1100px)] max-w-full">
              <ProductImage path={current?.storage_path} alt={current?.alt_text || name} theme={theme} sizes="100vw" />
            </div>
            <button type="button" autoFocus className="absolute top-4 end-4 grid size-12 place-items-center rounded-full bg-ivory text-obsidian" aria-label={t.common.close}>
              <X className="size-5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
