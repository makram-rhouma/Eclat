"use client";

import { useEffect, useMemo } from "react";
import type { Quote } from "@/features/checkout/actions";
import { useCart } from "@/features/cart/CartProvider";
import { useI18n } from "@/i18n/client";
import { fmt } from "@/i18n/config";

/** Messages par ligne (épuisé, stock insuffisant) + synchronisation des prix avec le serveur. */
export function useQuoteIssues(quote: Quote | null) {
  const { sync } = useCart();
  const { t } = useI18n();

  useEffect(() => {
    if (!quote) return;
    sync(quote.lines.filter((l) => l.available && l.unit_price_tnd !== null).map((l) => ({ variantId: l.variant_id, unitPriceTnd: l.unit_price_tnd!, maxQty: l.stock_qty })));
  }, [quote, sync]);

  return useMemo(() => {
    const issues: Record<string, string> = {};
    for (const l of quote?.lines ?? []) {
      if (!l.available) issues[l.variant_id] = t.cart.issueUnavailable;
      else if (l.stock_qty <= 0) issues[l.variant_id] = t.cart.issueSoldOut;
      else if (l.stock_qty < l.quantity) issues[l.variant_id] = fmt(t.cart.issueLow, { n: l.stock_qty });
    }
    return issues;
  }, [quote, t]);
}
