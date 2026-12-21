import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { ACCENTS, DEFAULT_LOCALE, LOCALES, PREF_COOKIES, THEMES, pick } from "@/i18n/config";
import { DICTIONARIES } from "@/i18n/dictionaries";

export const getPrefs = cache(async () => {
  const c = await cookies();
  return {
    locale: pick(LOCALES, c.get(PREF_COOKIES.locale)?.value, DEFAULT_LOCALE),
    theme: pick(THEMES, c.get(PREF_COOKIES.theme)?.value, "dark"),
    accent: pick(ACCENTS, c.get(PREF_COOKIES.accent)?.value, "gold"),
  };
});

export async function getI18n() {
  const { locale } = await getPrefs();
  return { locale, t: DICTIONARIES[locale] };
}
