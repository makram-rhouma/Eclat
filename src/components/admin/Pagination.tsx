import Link from "next/link";
import { getAdminI18n } from "@/i18n/admin";
import { fmt } from "@/i18n/config";

/** Composant serveur : `href` est une fonction, non transmissible à un composant client. */
export async function Pagination({ page, totalPages, href }: { page: number; totalPages: number; href: (p: number) => string }) {
  if (totalPages <= 1) return null;
  const { t } = await getAdminI18n();
  return (
    <nav aria-label={t.common.pagination} className="mt-4 flex items-center justify-end gap-2 text-sm">
      {page > 1 ? <Link href={href(page - 1)} className="a-btn">{t.common.previous}</Link> : <span className="a-btn opacity-40">{t.common.previous}</span>}
      <span className="px-2 text-fg/50">{fmt(t.common.page, { page, total: totalPages })}</span>
      {page < totalPages ? <Link href={href(page + 1)} className="a-btn">{t.common.next}</Link> : <span className="a-btn opacity-40">{t.common.next}</span>}
    </nav>
  );
}
