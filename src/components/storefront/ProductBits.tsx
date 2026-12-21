"use client";

import { discountPercent, formatTnd } from "@/lib/money";
import { useI18n } from "@/i18n/client";
import { fmt } from "@/i18n/config";

export function PriceDisplay({ price, compareAt, from = false, size = "md" }: { price: number; compareAt?: number | null; from?: boolean; size?: "md" | "lg" }) {
  const { t } = useI18n();
  const pct = discountPercent(price, compareAt);
  return (
    <p className={`flex flex-wrap items-baseline gap-x-2 ${size === "lg" ? "text-3xl font-display" : "text-[0.95rem]"}`}>
      <span className="font-semibold">
        {from && <span className="me-1 font-sans text-xs font-normal text-muted">{t.product.from}</span>}
        {formatTnd(price)}
      </span>
      {pct && (
        <>
          <s className="text-sm text-muted" aria-label={fmt(t.product.initialPrice, { price: formatTnd(compareAt!) })}>{formatTnd(compareAt!)}</s>
          <span dir="ltr" className="rounded-full bg-gold/15 px-2 py-0.5 font-sans text-[0.7rem] font-semibold text-amber">−{pct} %</span>
        </>
      )}
    </p>
  );
}

export function StockBadge({ qty, threshold = 3 }: { qty: number; threshold?: number }) {
  const { t } = useI18n();
  const base = "inline-flex items-center gap-1.5 text-xs font-medium";
  const dot = "size-1.5 rounded-full bg-current";
  if (qty <= 0) return <span className={`${base} text-danger`}><span className={dot} />{t.product.outOfStock}</span>;
  if (qty <= threshold) return <span className={`${base} text-amber`}><span className={`${dot} animate-pulse`} />{fmt(t.product.lowStock, { n: qty })}</span>;
  return <span className={`${base} text-success`}><span className={dot} />{t.product.inStock}</span>;
}
