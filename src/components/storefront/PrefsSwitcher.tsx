"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Moon, Palette, Sun } from "lucide-react";
import { ACCENTS, ACCENT_SWATCH, LOCALES, LOCALE_META, PREF_COOKIES, type Accent, type Locale, type Theme } from "@/i18n/config";
import { useI18n } from "@/i18n/client";

/** Enregistre la préférence (cookie lu par le serveur) et l'applique tout de suite à <html>. */
function savePref(cookie: string, value: string, attrs: Record<string, string>) {
  document.cookie = `${cookie}=${value}; path=/; max-age=31536000; samesite=lax`;
  for (const [k, v] of Object.entries(attrs)) document.documentElement.setAttribute(k, v);
}

/** Langue, thème clair/sombre et couleur d'accent — cookies lus par le layout racine. */
export function PrefsPanel({ tone = "auto" }: { tone?: "auto" | "dark" }) {
  const { t, locale } = useI18n();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [theme, setTheme] = useState<Theme>("dark");
  const [accent, setAccent] = useState<Accent>("gold");

  useEffect(() => {
    const el = document.documentElement;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture unique de l'état appliqué par le serveur
    setTheme(el.dataset.theme === "light" ? "light" : "dark");
    setAccent((el.dataset.accent as Accent) ?? "gold");
  }, []);

  const chooseLocale = (l: Locale) => {
    if (l === locale) return;
    savePref(PREF_COOKIES.locale, l, { lang: LOCALE_META[l].htmlLang, dir: LOCALE_META[l].dir });
    startTransition(() => router.refresh());
  };
  const chooseTheme = (v: Theme) => {
    setTheme(v);
    savePref(PREF_COOKIES.theme, v, { "data-theme": v });
  };
  const chooseAccent = (v: Accent) => {
    setAccent(v);
    savePref(PREF_COOKIES.accent, v, { "data-accent": v });
  };

  const chip = (active: boolean) =>
    `flex min-h-10 items-center justify-center gap-1.5 rounded-full border px-3 text-sm transition-colors ${
      active ? "border-gold bg-gold text-obsidian" : tone === "dark" ? "border-white/15 text-ivory hover:border-gold" : "border-line hover:border-gold"
    }`;

  return (
    <div className={`space-y-5 ${pending ? "opacity-60" : ""}`} aria-busy={pending}>
      <fieldset>
        <legend className="eyebrow mb-2 text-gold">{t.prefs.language}</legend>
        <div className="grid grid-cols-2 gap-2">
          {LOCALES.map((l) => (
            <button key={l} type="button" lang={LOCALE_META[l].htmlLang} dir={LOCALE_META[l].dir} className={chip(l === locale)} aria-pressed={l === locale} onClick={() => chooseLocale(l)}>
              {LOCALE_META[l].label}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="eyebrow mb-2 text-gold">{t.prefs.theme}</legend>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className={chip(theme === "dark")} aria-pressed={theme === "dark"} onClick={() => chooseTheme("dark")}><Moon className="size-4" /> {t.prefs.dark}</button>
          <button type="button" className={chip(theme === "light")} aria-pressed={theme === "light"} onClick={() => chooseTheme("light")}><Sun className="size-4" /> {t.prefs.light}</button>
        </div>
      </fieldset>
      <fieldset>
        <legend className="eyebrow mb-2 text-gold">{t.prefs.accent}</legend>
        <div className="flex flex-wrap gap-2.5">
          {ACCENTS.map((a) => (
            <button
              key={a}
              type="button"
              title={t.prefs.accents[a]}
              aria-label={t.prefs.accents[a]}
              aria-pressed={a === accent}
              onClick={() => chooseAccent(a)}
              className={`grid size-10 place-items-center rounded-full ring-offset-2 ring-offset-transparent transition-transform hover:scale-110 ${a === accent ? "ring-2 ring-fg/70" : ""}`}
              style={{ background: `radial-gradient(circle at 35% 30%, #fff8, transparent 45%), ${ACCENT_SWATCH[a]}` }}
            >
              {a === accent && <Check className="size-4 text-obsidian" />}
            </button>
          ))}
        </div>
      </fieldset>
    </div>
  );
}

/** `up` : le panneau s’ouvre au-dessus (bas de la barre latérale admin). */
export function PrefsButton({ up = false }: { up?: boolean }) {
  const { t, locale } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button type="button" className="flex h-11 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold transition-colors hover:text-gold-soft" aria-expanded={open} aria-label={t.prefs.title} onClick={() => setOpen((v) => !v)}>
        <Palette className="size-5" />
        <span className="hidden sm:inline">{LOCALE_META[locale].short}</span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label={t.prefs.title}
            initial={{ opacity: 0, y: up ? 8 : -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: up ? 8 : -8, scale: 0.97 }}
            transition={{ duration: 0.18 }}
            className={`absolute z-50 w-[min(88vw,300px)] ${up ? "start-0 bottom-full mb-3" : "end-0 top-full mt-3"} rounded-3xl border border-line bg-surface p-5 text-fg shadow-2xl`}
          >
            <PrefsPanel />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
