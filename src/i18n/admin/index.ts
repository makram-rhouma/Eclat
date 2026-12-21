import "server-only";
import { LOCALE_META } from "@/i18n/config";
import { getPrefs } from "@/i18n/server";
import { ADMIN_DICTS } from "@/i18n/admin/dicts";

/** Dictionnaire admin + formateur de dates pour les pages serveur du back-office. */
export async function getAdminI18n() {
  const { locale } = await getPrefs();
  const intl = LOCALE_META[locale].intl;
  return {
    locale,
    t: ADMIN_DICTS[locale],
    dt: (d: string) => new Date(d).toLocaleString(intl, { dateStyle: "short", timeStyle: "short", timeZone: "Africa/Tunis" }),
  };
}
