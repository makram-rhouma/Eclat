"use client";

import { useState, useTransition } from "react";
import { setCategoryTheme } from "@/features/admin/catalog-actions";
import type { ActionState } from "@/features/admin/helpers";
import { ActionMessage } from "@/components/admin/ui";
import { BottleArt, THEME_STYLES } from "@/components/brand/BottleArt";
import { PRODUCT_THEMES, type ProductTheme } from "@/lib/images";
import { fmt } from "@/i18n/config";
import { useAdminI18n } from "@/i18n/admin/client";


export function ThemeEditor({ categories }: { categories: { id: string; name: string; theme: ProductTheme }[] }) {
  const [themes, setThemes] = useState(Object.fromEntries(categories.map((c) => [c.id, c.theme])) as Record<string, ProductTheme>);
  const [state, setState] = useState<ActionState>({});
  const [pending, start] = useTransition();
  const { t: tr } = useAdminI18n();

  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {categories.map((c) => {
          const t = THEME_STYLES[themes[c.id]!];
          return (
            <section key={c.id} className="a-card overflow-hidden">
              <div className="relative aspect-[4/3] transition-colors duration-300" style={{ background: `linear-gradient(160deg, ${t.bg}, ${t.bg2})` }}>
                <BottleArt theme={themes[c.id]} bare className="absolute inset-0 h-full w-full" />
                <p className={`absolute bottom-3 start-4 font-display text-2xl ${t.text === "light" ? "text-ivory" : "text-ink"}`}>{c.name}</p>
              </div>
              <div className="flex gap-2 p-3" role="radiogroup" aria-label={fmt(tr.theme.moodOf, { name: c.name })}>
                {PRODUCT_THEMES.map((th) => (
                  <button key={th} type="button" role="radio" aria-checked={themes[c.id] === th} title={tr.themes[th]} onClick={() => setThemes((s) => ({ ...s, [c.id]: th }))} className={`flex flex-1 flex-col items-center gap-1 rounded p-1.5 text-[0.65rem] ${themes[c.id] === th ? "bg-fg/10 text-fg" : "text-fg/45"}`}>
                    <span className="size-5 rounded-full border border-fg/20" style={{ background: THEME_STYLES[th].swatch }} />{tr.themes[th]}
                  </button>
                ))}
              </div>
            </section>
          );
        })}
      </div>
      <div className="mt-4 flex items-center gap-3">
        <button type="button" className="a-btn-gold" disabled={pending} onClick={() => start(async () => {
          for (const c of categories) {
            if (themes[c.id] !== c.theme) {
              const res = await setCategoryTheme(c.id, themes[c.id]!);
              if (res.error) return setState(res);
            }
          }
          setState({ ok: true, message: tr.theme.saved });
        })}>{tr.common.save}</button>
        <ActionMessage state={state} />
      </div>
    </>
  );
}
