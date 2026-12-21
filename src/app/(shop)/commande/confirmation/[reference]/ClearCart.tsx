"use client";

import { useEffect } from "react";
import { useCart } from "@/features/cart/CartProvider";

/** Vide le panier une fois la commande enregistrée. */
export function ClearCart() {
  const { clear, ready } = useCart();
  useEffect(() => {
    if (!ready) return;
    clear();
    sessionStorage.removeItem("eclat-coupon");
  }, [ready, clear]);
  return null;
}
