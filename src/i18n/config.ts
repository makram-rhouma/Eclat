export const LOCALES = ["fr", "tn", "ar", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "fr";

export const LOCALE_META: Record<Locale, { label: string; short: string; htmlLang: string; dir: "ltr" | "rtl"; intl: string }> = {
  fr: { label: "Français", short: "FR", htmlLang: "fr", dir: "ltr", intl: "fr-TN" },
  tn: { label: "تونسي", short: "TN", htmlLang: "ar-TN", dir: "rtl", intl: "ar-TN" },
  ar: { label: "العربية", short: "ع", htmlLang: "ar", dir: "rtl", intl: "ar-TN" },
  en: { label: "English", short: "EN", htmlLang: "en", dir: "ltr", intl: "en-GB" },
};

export const THEMES = ["dark", "light"] as const;
export type Theme = (typeof THEMES)[number];
export const ACCENTS = ["gold", "rose", "emerald", "sapphire", "amethyst"] as const;
export type Accent = (typeof ACCENTS)[number];
export const ACCENT_SWATCH: Record<Accent, string> = { gold: "#d4af37", rose: "#e3a49b", emerald: "#5cc39b", sapphire: "#7fa8ee", amethyst: "#b99cf0" };

export const PREF_COOKIES = { locale: "eclat_locale", theme: "eclat_theme", accent: "eclat_accent" } as const;

export const pick = <T extends string>(list: readonly T[], v: string | undefined, fallback: T): T => (list.includes(v as T) ? (v as T) : fallback);

/** "Bonjour {name}" + { name: "Sami" } → "Bonjour Sami". */
export function fmt(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}
