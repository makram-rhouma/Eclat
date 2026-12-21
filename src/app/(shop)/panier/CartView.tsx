"use client";

import Link from "next/link";
import { useState } from "react";
import { ShoppingBag } from "lucide-react";
import { lineKey, useCart } from "@/features/cart/CartProvider";
import { useI18n } from "@/i18n/client";
import { useQuote, useStoredCoupon } from "@/features/cart/useQuote";
import { useQuoteIssues } from "@/features/cart/useQuoteIssues";
import { CartItem } from "@/components/storefront/CartItem";
import { CouponForm, OrderSummary } from "@/components/storefront/OrderSummary";
import type { Governorate } from "@/lib/shipping";

export function CartView({ governorates }: { governorates: Governorate[] }) {
  const { t } = useI18n();
  const { lines, ready, clear } = useCart();
  const [coupon, setCoupon] = useStoredCoupon();
  const [governorate, setGovernorate] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);
  const { quote, couponMessage, error, loading } = useQuote(lines, governorate, coupon, ready);
  const issues = useQuoteIssues(quote);
  const blocked = Object.keys(issues).length > 0;

  if (!ready) return <div className="container-lux py-20"><div className="skeleton h-40 w-full" /></div>;

  if (lines.length === 0) {
    return (
      <div className="container-lux flex flex-col items-center py-28 text-center">
        <ShoppingBag className="size-12 text-gold" strokeWidth={1.2} />
        <h1 className="mt-6 font-display text-5xl">{t.cart.empty}</h1>
        <p className="mt-3 text-muted">{t.cart.emptyText}</p>
        <Link href="/boutique" className="btn-gold mt-8">{t.cart.discover}</Link>
      </div>
    );
  }

  return (
    <div className="container-lux py-12 lg:py-16">
      <h1 className="font-display text-5xl sm:text-6xl">{t.cart.page}</h1>
      <div className="mt-8 grid gap-10 lg:grid-cols-[1.6fr_1fr]">
        <div>
          <ul className="divide-y divide-line border-y border-line">
            {lines.map((l) => <CartItem key={lineKey(l)} line={l} issue={issues[l.variantId]} />)}
          </ul>
          <div className="mt-4 flex items-center gap-3 text-sm">
            {confirmClear ? (
              <>
                <span>{t.cart.clearAsk}</span>
                <button type="button" className="font-semibold text-danger underline" onClick={() => { clear(); setCoupon(""); }}>{t.cart.clearYes}</button>
                <button type="button" className="underline" onClick={() => setConfirmClear(false)}>{t.common.cancel}</button>
              </>
            ) : (
              <button type="button" className="min-h-10 text-muted underline hover:text-danger" onClick={() => setConfirmClear(true)}>{t.cart.clear}</button>
            )}
          </div>
        </div>
        <div className="space-y-4 lg:sticky lg:top-28 lg:self-start">
          <OrderSummary quote={quote} loading={loading} error={error}>
            <div className="mt-5">
              <label htmlFor="gov-estimate" className="label">{t.cart.estimate}</label>
              <select id="gov-estimate" value={governorate} onChange={(e) => setGovernorate(e.target.value)} className="field">
                <option value="">{t.cart.chooseGov}</option>
                {governorates.map((g) => <option key={g.governorate}>{g.governorate}</option>)}
              </select>
            </div>
            <CouponForm coupon={coupon} onChange={setCoupon} message={couponMessage} />
            {blocked && <p className="mt-4 text-sm text-danger" role="alert">{t.cart.fix}</p>}
            <Link href={blocked ? "#" : "/commande"} aria-disabled={blocked} className={`btn-gold mt-5 w-full ${blocked ? "pointer-events-none opacity-50" : ""}`}>
              {t.cart.order}
            </Link>
          </OrderSummary>
        </div>
      </div>
    </div>
  );
}
