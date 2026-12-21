// Couleurs de flacon proposées à la personnalisation. Toute modification doit suivre
// la contrainte order_items.bottle_color (migration 20261222000003).
export const BOTTLE_COLOR_KEYS = ["obsidian", "amber", "ivory", "rose", "emerald", "sapphire"] as const;
export type BottleColor = (typeof BOTTLE_COLOR_KEYS)[number];

export const BOTTLE_COLORS: Record<BottleColor, { liquid: string; hi: string; deep: string; label: string; swatch: string }> = {
  obsidian: { liquid: "#5a3618", hi: "#9a6630", deep: "#24160a", label: "#f1d9a4", swatch: "#2a1d12" },
  amber: { liquid: "#c98535", hi: "#f3bb66", deep: "#7a4a1c", label: "#3f2209", swatch: "#c98535" },
  ivory: { liquid: "#ecd29c", hi: "#fff4dc", deep: "#c79a52", label: "#7a5524", swatch: "#f1e2c2" },
  rose: { liquid: "#e8a39b", hi: "#ffd6cf", deep: "#b86d66", label: "#6e3c30", swatch: "#e8a39b" },
  emerald: { liquid: "#1f8a64", hi: "#62d8a8", deep: "#0d4a34", label: "#e9fff5", swatch: "#1f8a64" },
  sapphire: { liquid: "#2f5fb3", hi: "#86b4ff", deep: "#16306a", label: "#eef4ff", swatch: "#2f5fb3" },
};

export const isBottleColor = (v: unknown): v is BottleColor => typeof v === "string" && (BOTTLE_COLOR_KEYS as readonly string[]).includes(v);

/** Couleur par défaut d'un produit d'après son ambiance (thème) en base. */
export const defaultBottleColor = (theme: string | null | undefined): BottleColor => (isBottleColor(theme) ? theme : "obsidian");
