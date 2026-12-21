import type { Metadata } from "next";
import { AdminI18nProvider } from "@/i18n/admin/client";
import { getAdminI18n } from "@/i18n/admin";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getAdminI18n();
  return { title: { default: t.meta.title, template: t.meta.template }, robots: { index: false, follow: false } };
}

/** Back-office : dictionnaire admin (séparé de celui de la boutique) fourni à tous les écrans /admin. */
export default async function AdminRootLayout({ children }: { children: React.ReactNode }) {
  const { locale, t } = await getAdminI18n();
  return <AdminI18nProvider locale={locale} t={t}>{children}</AdminI18nProvider>;
}
