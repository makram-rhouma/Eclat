/* eslint-disable @next/next/no-img-element -- SVG vectoriel local : pas d'optimisation nécessaire. */

type Variant = "wordmark" | "monogram" | "full";

const SRC: Record<Variant, { src: string; w: number; h: number }> = {
  wordmark: { src: "/brand/eclat-wordmark.svg", w: 860, h: 235 },
  monogram: { src: "/brand/eclat-monogram.svg", w: 440, h: 470 },
  full: { src: "/brand/eclat-logo.svg", w: 1200, h: 1200 },
};

/** Logo officiel (assets/ECLAT_LOGO.svg) — recadrages du même fichier, jamais réécrit en police système. */
export function BrandLogo({ variant = "wordmark", className = "", decorative = false }: { variant?: Variant; className?: string; decorative?: boolean }) {
  const s = SRC[variant];
  return <img src={s.src} width={s.w} height={s.h} alt={decorative ? "" : "ÉCLAT PARFUMS"} className={className} />;
}
