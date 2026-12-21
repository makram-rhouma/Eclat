import type { Locale } from "@/i18n/config";
import { adminAr } from "@/i18n/admin/ar";
import { adminEn } from "@/i18n/admin/en";
import { adminFr, type AdminDict } from "@/i18n/admin/fr";
import { adminTn } from "@/i18n/admin/tn";

export const ADMIN_DICTS: Record<Locale, AdminDict> = { fr: adminFr, en: adminEn, ar: adminAr, tn: adminTn };
