"use client";

import { createContext, useContext } from "react";
import type { Locale } from "@/i18n/config";
import type { AdminDict } from "@/i18n/admin/fr";
import { translateAdminMsg } from "@/i18n/admin/messages";

const Ctx = createContext<{ locale: Locale; t: AdminDict } | null>(null);

export function AdminI18nProvider({ locale, t, children }: { locale: Locale; t: AdminDict; children: React.ReactNode }) {
  return <Ctx value={{ locale, t }}>{children}</Ctx>;
}

export function useAdminI18n() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAdminI18n hors de AdminI18nProvider");
  return { ...ctx, msg: (s: string | undefined) => translateAdminMsg(s, ctx.locale) };
}
