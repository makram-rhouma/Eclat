"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ProductTheme } from "@/lib/images";
import { useI18n } from "@/i18n/client";
import { fmt } from "@/i18n/config";
import { defaultBottleColor, isBottleColor, type BottleColor } from "@/lib/bottle";

export type CartLine = {
  variantId: string;
  slug: string;
  name: string;
  volumeMl: number | null;
  /** Prix affiché à l'ajout : indicatif, le serveur recalcule tout. */
  unitPriceTnd: number;
  theme: ProductTheme;
  imagePath: string | null;
  quantity: number;
  maxQty: number;
  /** Couleur de flacon personnalisée : une même variante peut figurer en plusieurs couleurs. */
  color: BottleColor;
};

export const lineKey = (l: Pick<CartLine, "variantId" | "color">) => `${l.variantId}:${l.color}`;

type CartContext = {
  lines: CartLine[];
  count: number;
  ready: boolean;
  drawerOpen: boolean;
  /** Nom du produit ajouté, ou null après un retrait (message lu par les lecteurs d'écran). */
  announcement: string | null;
  setDrawerOpen: (open: boolean) => void;
  add: (line: Omit<CartLine, "quantity">, quantity: number) => void;
  setQuantity: (key: string, quantity: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  sync: (updates: { variantId: string; unitPriceTnd: number; maxQty: number }[]) => void;
};

const Ctx = createContext<CartContext | null>(null);
const STORAGE_KEY = "eclat-cart-v1";
export const MAX_LINE_QTY = 20;

export function clampQty(quantity: number, maxQty: number): number {
  return Math.max(1, Math.min(quantity, MAX_LINE_QTY, Math.max(maxQty, 1)));
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { t } = useI18n();
  const [announcement, setAnnouncement] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- hydratation unique depuis localStorage
      if (raw) setLines((JSON.parse(raw) as CartLine[]).filter((l) => l.variantId && l.quantity > 0).map((l) => ({ ...l, color: isBottleColor(l.color) ? l.color : defaultBottleColor(l.theme) })));
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
    setReady(true);
    // Synchronise les onglets ouverts.
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setLines(e.newValue ? (JSON.parse(e.newValue) as CartLine[]) : []);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  }, [lines, ready]);

  const add = useCallback((line: Omit<CartLine, "quantity">, quantity: number) => {
    setLines((prev) => {
      const key = lineKey(line);
      const existing = prev.find((l) => lineKey(l) === key);
      if (existing) {
        return prev.map((l) => (lineKey(l) === key ? { ...l, ...line, quantity: clampQty(l.quantity + quantity, line.maxQty) } : l));
      }
      return [...prev, { ...line, quantity: clampQty(quantity, line.maxQty) }];
    });
    setAnnouncement(line.name);
    setDrawerOpen(true);
  }, []);

  const setQuantity = useCallback((key: string, quantity: number) => {
    setLines((prev) => prev.map((l) => (lineKey(l) === key ? { ...l, quantity: clampQty(quantity, l.maxQty) } : l)));
  }, []);

  const remove = useCallback((key: string) => {
    setLines((prev) => prev.filter((l) => lineKey(l) !== key));
    setAnnouncement(null);
  }, []);

  const clear = useCallback(() => setLines([]), []);

  /** Aligne prix et stock affichés sur le devis serveur. */
  const sync = useCallback((updates: { variantId: string; unitPriceTnd: number; maxQty: number }[]) => {
    setLines((prev) => {
      let changed = false;
      const next = prev.map((l) => {
        const u = updates.find((x) => x.variantId === l.variantId);
        if (!u || (u.unitPriceTnd === l.unitPriceTnd && u.maxQty === l.maxQty)) return l;
        changed = true;
        return { ...l, unitPriceTnd: u.unitPriceTnd, maxQty: u.maxQty };
      });
      return changed ? next : prev;
    });
  }, []);

  const value = useMemo<CartContext>(
    () => ({
      lines,
      count: lines.reduce((n, l) => n + l.quantity, 0),
      ready,
      drawerOpen,
      announcement: announcement ?? null,
      setDrawerOpen,
      add,
      setQuantity,
      remove,
      clear,
      sync,
    }),
    [lines, ready, drawerOpen, announcement, add, setQuantity, remove, clear, sync],
  );

  return (
    <Ctx.Provider value={value}>
      {children}
      <p className="sr-only" aria-live="polite">
        {announcement === undefined ? "" : announcement === null ? t.cart.removed : fmt(t.cart.added, { name: announcement })}
      </p>
    </Ctx.Provider>
  );
}

export function useCart(): CartContext {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useCart doit être utilisé dans <CartProvider>.");
  return ctx;
}
