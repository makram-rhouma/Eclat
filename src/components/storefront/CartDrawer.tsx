"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ShoppingBag, X } from "lucide-react";
import { lineKey, useCart } from "@/features/cart/CartProvider";
import { useI18n } from "@/i18n/client";
import { LOCALE_META } from "@/i18n/config";
import { CartItem } from "@/components/storefront/CartItem";
import { estimateSubtotalMillimes, formatTnd } from "@/lib/money";

export function CartDrawer() {
  const { t, locale } = useI18n();
  const off = LOCALE_META[locale].dir === "rtl" ? "-100%" : "100%";
  const { lines, drawerOpen, setDrawerOpen, count } = useCart();
  const panelRef = useRef<HTMLDivElement>(null);
  const subtotal = estimateSubtotalMillimes(lines) / 1000;

  useEffect(() => {
    if (!drawerOpen) return;
    const previous = document.activeElement as HTMLElement | null;
    panelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDrawerOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      previous?.focus();
    };
  }, [drawerOpen, setDrawerOpen]);

  return (
    <AnimatePresence>
      {drawerOpen && (
        <>
          <motion.div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDrawerOpen(false)} />
          <motion.div
            ref={panelRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="cart-title"
            className="fixed inset-y-0 end-0 z-50 flex w-full max-w-md flex-col bg-bg text-fg shadow-2xl outline-none"
            initial={{ x: off }}
            animate={{ x: 0 }}
            exit={{ x: off }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <h2 id="cart-title" className="font-display text-2xl">
                {t.cart.title} <span className="text-base text-muted">({count})</span>
              </h2>
              <button type="button" className="grid size-11 place-items-center rounded-full hover:bg-fg/5" aria-label={t.cart.close} onClick={() => setDrawerOpen(false)}>
                <X className="size-5" />
              </button>
            </div>
            {lines.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
                <ShoppingBag className="size-10 text-gold" strokeWidth={1.2} />
                <p className="font-display text-2xl">{t.cart.empty}</p>
                <p className="text-sm text-muted">{t.cart.emptyText}</p>
                <Link href="/boutique" className="btn-dark" onClick={() => setDrawerOpen(false)}>
                  {t.cart.discover}
                </Link>
              </div>
            ) : (
              <>
                <ul className="flex-1 divide-y divide-line overflow-y-auto px-5">
                  {lines.map((l) => (
                    <CartItem key={lineKey(l)} line={l} compact />
                  ))}
                </ul>
                <div className="space-y-3 border-t border-line bg-surface px-5 py-5">
                  <div className="flex justify-between text-sm">
                    <span>{t.cart.subtotalEst}</span>
                    <span className="font-semibold">{formatTnd(subtotal)}</span>
                  </div>
                  <p className="text-xs text-muted">{t.cart.note}</p>
                  <Link href="/commande" className="btn-gold w-full" onClick={() => setDrawerOpen(false)}>
                    {t.cart.checkout}
                  </Link>
                  <Link href="/panier" className="btn-ghost w-full" onClick={() => setDrawerOpen(false)}>
                    {t.cart.view}
                  </Link>
                </div>
              </>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
