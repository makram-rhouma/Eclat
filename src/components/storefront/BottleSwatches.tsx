"use client";

import { Check } from "lucide-react";
import { BOTTLE_COLORS, BOTTLE_COLOR_KEYS, type BottleColor } from "@/lib/bottle";
import { useI18n } from "@/i18n/client";

/** Pastilles de couleur de flacon (boutons radio accessibles). */
export function BottleSwatches({ value, onChange, name = "bottle_color" }: { value: BottleColor; onChange: (c: BottleColor) => void; name?: string }) {
  const { t } = useI18n();
  return (
    <div role="radiogroup" aria-label={t.bottle.color} className="flex flex-wrap gap-2.5">
      {BOTTLE_COLOR_KEYS.map((c) => {
        const on = c === value;
        return (
          <label key={c} title={t.bottle.colors[c]} className={`relative grid size-10 cursor-pointer place-items-center rounded-full ring-offset-2 ring-offset-bg transition-transform duration-200 hover:scale-110 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-gold ${on ? "scale-110 ring-2 ring-gold" : ""}`} style={{ background: `radial-gradient(circle at 32% 28%, ${BOTTLE_COLORS[c].hi}, ${BOTTLE_COLORS[c].swatch} 55%, ${BOTTLE_COLORS[c].deep})` }}>
            <input type="radio" name={name} value={c} checked={on} onChange={() => onChange(c)} className="sr-only" aria-label={t.bottle.colors[c]} />
            {on && <Check className="size-4 drop-shadow" style={{ color: BOTTLE_COLORS[c].label }} />}
          </label>
        );
      })}
    </div>
  );
}
