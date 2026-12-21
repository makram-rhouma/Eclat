"use client";

import { useSyncExternalStore } from "react";
import { isBottleColor, type BottleColor } from "@/lib/bottle";

// Couleur de flacon choisie (accueil, fiche produit) : partagée par tous les composants et conservée entre visites.
const KEY = "eclat-bottle-color";
const EVENT = "eclat-bottle-color";

const subscribe = (cb: () => void) => {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => { window.removeEventListener(EVENT, cb); window.removeEventListener("storage", cb); };
};
const read = (): BottleColor | null => {
  const v = localStorage.getItem(KEY);
  return isBottleColor(v) ? v : null;
};

/** Couleur choisie par le visiteur, ou `fallback` (ambiance du produit) s'il n'a encore rien choisi. */
export function useBottleColor(fallback: BottleColor = "obsidian") {
  const chosen = useSyncExternalStore(subscribe, read, () => null);
  const set = (c: BottleColor) => {
    localStorage.setItem(KEY, c);
    window.dispatchEvent(new Event(EVENT));
  };
  return [chosen ?? fallback, set] as const;
}
