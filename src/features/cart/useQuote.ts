"use client";

import { useEffect, useState } from "react";
import { quoteCart, type Quote } from "@/features/checkout/actions";
import type { CartLine } from "@/features/cart/CartProvider";
import { useI18n } from "@/i18n/client";
import { fmt } from "@/i18n/config";
import { formatTnd } from "@/lib/money";

const COUPON_KEY = "eclat-coupon";

export function useStoredCoupon() {
  const [coupon, setCouponState] = useState("");
  // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture unique de sessionStorage après hydratation
  useEffect(() => setCouponState(sessionStorage.getItem(COUPON_KEY) ?? ""), []);
  const setCoupon = (c: string) => {
    setCouponState(c);
    if (c) sessionStorage.setItem(COUPON_KEY, c);
    else sessionStorage.removeItem(COUPON_KEY);
  };
  return [coupon, setCoupon] as const;
}

/** Devis serveur (prix, stock, remise, livraison) recalculé à chaque changement du panier. */
export function useQuote(lines: CartLine[], governorate: string, coupon: string, enabled: boolean) {
  const { t } = useI18n();
  const [quote, setQuote] = useState<Quote | null>(null);
  const [couponCode, setCouponCode] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const key = JSON.stringify([lines.map((l) => [l.variantId, l.color, l.quantity]), governorate, coupon]);

  useEffect(() => {
    if (!enabled || lines.length === 0) return;
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- état de chargement d'une requête serveur
    setLoading(true);
    const t = setTimeout(async () => {
      try {
        const res = await quoteCart({ items: lines.map((l) => ({ variant_id: l.variantId, quantity: l.quantity, bottle_color: l.color })), governorate, coupon });
        if (cancelled) return;
        if (res.ok) {
          setQuote(res.quote);
          setCouponCode(res.couponError);
          setErrorCode(null);
        } else setErrorCode(res.error);
      } catch {
        if (!cancelled) setErrorCode("NETWORK");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 250);
    return () => { cancelled = true; clearTimeout(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `key` résume lines/governorate/coupon
  }, [key, enabled]);

  const tr = (code: string | null) => (code ? (t.errors[code] ?? t.errors.GENERIC!) : null);
  const couponMessage =
    couponCode === "COUPON_MINIMUM" && quote?.coupon_minimum_tnd ? fmt(t.summary.couponMinimum, { amount: formatTnd(quote.coupon_minimum_tnd) }) : tr(couponCode);
  return { quote, couponMessage, error: tr(errorCode), loading };
}
