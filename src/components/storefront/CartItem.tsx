"use client";

import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { lineKey, useCart, type CartLine, MAX_LINE_QTY } from "@/features/cart/CartProvider";
import { BOTTLE_COLORS } from "@/lib/bottle";
import { useI18n } from "@/i18n/client";
import { fmt } from "@/i18n/config";
import { ProductImage } from "@/components/brand/ProductImage";
import { formatTnd } from "@/lib/money";

export function QuantityStepper({ value, max, onChange, label }: { value: number; max: number; onChange: (v: number) => void; label: string }) {
  const { t } = useI18n();
  const limit = Math.min(max, MAX_LINE_QTY);
  return (
    <div className="inline-flex items-center rounded-full border border-line bg-surface" role="group" aria-label={fmt(t.cart.qty, { name: label })}>
      <button type="button" className="grid size-10 place-items-center disabled:opacity-30" aria-label={t.cart.dec} disabled={value <= 1} onClick={() => onChange(value - 1)}>
        <Minus className="size-4" />
      </button>
      <span className="w-8 text-center text-sm font-semibold tabular-nums" aria-live="polite">
        {value}
      </span>
      <button type="button" className="grid size-10 place-items-center disabled:opacity-30" aria-label={t.cart.inc} disabled={value >= limit} onClick={() => onChange(value + 1)}>
        <Plus className="size-4" />
      </button>
    </div>
  );
}

export function CartItem({ line, compact = false, issue }: { line: CartLine; compact?: boolean; issue?: string }) {
  const { t } = useI18n();
  const { setQuantity, remove, setDrawerOpen } = useCart();
  const key = lineKey(line);
  return (
    <li className="flex gap-4 py-4" data-testid="cart-line">
      <Link href={`/parfum/${line.slug}`} onClick={() => setDrawerOpen(false)} className={`relative shrink-0 overflow-hidden rounded-2xl bg-surface-2 ${compact ? "h-24 w-20" : "h-32 w-26"}`}>
        <ProductImage path={line.imagePath} alt={line.name} theme={line.theme} color={line.color} sizes="120px" />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex justify-between gap-3">
          <div className="min-w-0">
            <Link href={`/parfum/${line.slug}`} onClick={() => setDrawerOpen(false)} className="block truncate font-display text-lg leading-tight hover:text-amber">
              {line.name}
            </Link>
            <p className="text-xs text-muted">{line.volumeMl ? `${line.volumeMl} ml · ` : ""}{formatTnd(line.unitPriceTnd)}</p>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-muted"><span className="size-3 rounded-full ring-1 ring-fg/20" style={{ background: BOTTLE_COLORS[line.color].swatch }} />{fmt(t.bottle.chosen, { color: t.bottle.colors[line.color] })}</p>
          </div>
          <p className="shrink-0 text-sm font-semibold">{formatTnd((line.unitPriceTnd * 1000 * line.quantity) / 1000)}</p>
        </div>
        {issue && <p className="mt-1 text-xs font-medium text-danger">{issue}</p>}
        <div className="mt-auto flex items-center justify-between pt-2">
          <QuantityStepper value={line.quantity} max={line.maxQty} label={line.name} onChange={(v) => setQuantity(key, v)} />
          <button type="button" className="inline-flex min-h-10 items-center gap-1.5 px-2 text-xs text-muted hover:text-danger" onClick={() => remove(key)}>
            <Trash2 className="size-4" /> {t.cart.remove}
          </button>
        </div>
      </div>
    </li>
  );
}
