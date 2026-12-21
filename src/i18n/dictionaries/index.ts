import type { Locale } from "@/i18n/config";
import { fr, type Dict } from "@/i18n/dictionaries/fr";
import { en } from "@/i18n/dictionaries/en";
import { ar } from "@/i18n/dictionaries/ar";
import { tn } from "@/i18n/dictionaries/tn";

export const DICTIONARIES: Record<Locale, Dict> = { fr, tn, ar, en };
