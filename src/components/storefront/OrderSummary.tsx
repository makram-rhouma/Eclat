"use client";

import { useState } from "react";
import { Tag, X } from "lucide-react";
import type { Quote } from "@/features/checkout/actions";
import { formatTnd } from "@/lib/money";
import { useI18n } from "@/i18n/client";
import { fmt } from "@/i18n/config";

export function OrderSummary({ quote, loading, error, children }: { quote: Quote | null; loading: boolean; error: string | null; children?: React.ReactNode }) {
  const { t } = useI18n();
  const row = "flex justify-between gap-4 py-1.5 text-sm";
  return (
    <section aria-labelledby="summary-title" aria-busy={loading} className="rounded-3xl border border-line bg-surface p-5 shadow-[0_30px_60px_-40px_rgba(0,0,0,0.5)] sm:p-7">
      <h2 id="summary-title" className="font-display text-2xl">{t.summary.title}</h2>
      {error && <p role="alert" className="mt-3 text-sm text-danger">{error}</p>}
      {!quote ? (
        <div className="mt-4 space-y-3" aria-hidden>
          <div className="skeleton h-4 w-full" /><div className="skeleton h-4 w-3/4" /><div className="skeleton h-6 w-1/2" />
        </div>
      ) : (
        <dl className={`mt-4 transition-opacity ${loading ? "opacity-60" : ""}`}>
          <div className={row}><dt>{t.summary.subtotal}</dt><dd>{formatTnd(quote.subtotal_tnd)}</dd></div>
          {quote.discount_tnd > 0 && (
            <div className={`${row} text-success`}><dt>{t.summary.discount} {quote.coupon_code && `(${quote.coupon_code})`}</dt><dd>−{formatTnd(quote.discount_tnd)}</dd></div>
          )}
          <div className={row}>
            <dt>{t.summary.shipping}</dt>
            <dd>{quote.shipping_error ? <span className="text-muted">{quote.shipping_error === "SHIPPING_ZONE_REQUIRED" ? t.summary.byGov : t.summary.unavailable}</span> : quote.shipping_fee_tnd === 0 ? t.summary.free : formatTnd(quote.shipping_fee_tnd)}</dd>
          </div>
          {quote.eta_text && !quote.shipping_error && <p className="text-xs text-muted" dir="auto">{quote.eta_text}</p>}
          {quote.free_from_tnd && quote.shipping_fee_tnd > 0 && (
            <p className="text-xs text-muted">{fmt(t.summary.freeFrom, { amount: formatTnd(quote.free_from_tnd) })}</p>
          )}
          <div className="mt-3 flex justify-between gap-4 border-t border-line pt-4 text-lg font-semibold">
            <dt>{t.summary.total}{quote.shipping_error ? t.summary.exShipping : ""}</dt>
            <dd data-testid="order-total">{formatTnd(quote.total_tnd)}</dd>
          </div>
          <p className="mt-1 text-xs text-muted">{t.summary.cod}</p>
        </dl>
      )}
      {children}
    </section>
  );
}

export function CouponForm({ coupon, onChange, message }: { coupon: string; onChange: (c: string) => void; message: string | null }) {
  const { t } = useI18n();
  const [draft, setDraft] = useState("");
  if (coupon && !message) {
    return (
      <p className="mt-4 flex items-center justify-between rounded-full bg-success/10 px-3 py-2 text-sm text-success">
        <span className="inline-flex items-center gap-2"><Tag className="size-4" /> {fmt(t.summary.couponApplied, { code: coupon })}</span>
        <button type="button" onClick={() => onChange("")} className="grid size-9 place-items-center" aria-label={t.summary.removeCoupon}><X className="size-4" /></button>
      </p>
    );
  }
  return (
    <div className="mt-4">
      <label htmlFor="coupon" className="label">{t.summary.coupon}</label>
      <div className="flex gap-2">
        <input id="coupon" value={draft} onChange={(e) => setDraft(e.target.value.toUpperCase())} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); onChange(draft.trim()); } }} className="field uppercase" maxLength={32} autoComplete="off" aria-describedby="coupon-msg" aria-invalid={!!message} />
        <button type="button" className="btn-ghost shrink-0 px-4" onClick={() => onChange(draft.trim())} disabled={!draft.trim()}>{t.summary.apply}</button>
      </div>
      <p id="coupon-msg" role="status" className="field-error">{message}{message && coupon && <button type="button" onClick={() => onChange("")} className="ms-2 underline">{t.summary.remove}</button>}</p>
    </div>
  );
}
