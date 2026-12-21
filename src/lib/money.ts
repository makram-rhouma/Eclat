// Calculs monétaires en millimes entiers (1 DT = 1000 millimes) : pas d'erreur d'arrondi flottant.
// Côté serveur, la base (numeric(10,3)) reste l'unique autorité pour les totaux de commande.

export function toMillimes(tnd: number | string | null | undefined): number {
  if (tnd === null || tnd === undefined || tnd === "") return 0;
  return Math.round(Number(tnd) * 1000);
}

const fmt = new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 0, maximumFractionDigits: 3 });

/** 25 → "25 DT", 22.5 → "22,500 DT" (millimes affichés dès qu'il y a une décimale). */
export function formatTnd(tnd: number | string | null | undefined): string {
  const m = toMillimes(tnd);
  const value = m / 1000;
  const text = m % 1000 === 0 ? fmt.format(value) : value.toLocaleString("fr-FR", { minimumFractionDigits: 3, maximumFractionDigits: 3 });
  return `${text} DT`;
}

export type CartLineEstimate = { unitPriceTnd: number; quantity: number };

/** Sous-total indicatif du panier (affichage uniquement, recalculé par le serveur au checkout). */
export function estimateSubtotalMillimes(lines: CartLineEstimate[]): number {
  return lines.reduce((sum, l) => sum + toMillimes(l.unitPriceTnd) * l.quantity, 0);
}

export function discountPercent(price: number, compareAt: number | null | undefined): number | null {
  if (!compareAt || compareAt <= price) return null;
  return Math.round((1 - toMillimes(price) / toMillimes(compareAt)) * 100);
}
