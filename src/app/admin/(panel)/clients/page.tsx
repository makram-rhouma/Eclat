import Link from "next/link";
import { PageHeader } from "@/components/admin/AdminShell";
import { EmptyState } from "@/components/admin/ui";
import { Pagination } from "@/components/admin/Pagination";
import { EDITOR_ROLES, requireStaff } from "@/lib/auth";
import { formatTnd } from "@/lib/money";
import { getAdminI18n } from "@/i18n/admin";

export async function generateMetadata() {
  return { title: (await getAdminI18n()).t.nav.clients };
}
const PAGE = 25;

export default async function ClientsPage({ searchParams }: PageProps<"/admin/clients">) {
  // Coordonnées clients : réservé owner/admin/manager (la logistique voit uniquement les commandes).
  const { supabase } = await requireStaff(EDITOR_ROLES);
  const sp = await searchParams;
  const { t, dt } = await getAdminI18n();
  const q = typeof sp.q === "string" ? sp.q.replace(/[,()*%\\]/g, " ").trim().slice(0, 60) : "";
  const page = Math.max(1, Number(sp.page) || 1);
  let query = supabase.from("customer_summaries").select("*", { count: "exact" }).order("last_order_at", { ascending: false });
  if (q) query = query.or(`customer_name.ilike.*${q}*,phone.like.*${q.replace(/\D/g, "") || q}*`);
  const { data, count } = await query.range((page - 1) * PAGE, page * PAGE - 1);

  return (
    <>
      <PageHeader title={t.nav.clients} description={t.clients.description} />
      <form className="a-card mb-4 flex gap-3 p-4">
        <label htmlFor="q" className="sr-only">{t.clients.search}</label>
        <input id="q" name="q" defaultValue={q} placeholder={t.clients.search} className="a-field" />
        <button className="a-btn-gold">{t.common.search}</button>
      </form>
      {!data?.length ? <EmptyState title={t.clients.empty} text={t.clients.emptyText} /> : (
        <div className="a-card overflow-x-auto">
          <table className="a-table min-w-[760px]">
            <thead><tr><th>{t.common.client}</th><th>{t.common.governorate}</th><th className="text-end">{t.clients.orders}</th><th className="text-end">{t.clients.delivered}</th><th className="text-end">{t.clients.revenue}</th><th>{t.clients.last}</th></tr></thead>
            <tbody>
              {data.map((c) => (
                <tr key={c.phone}>
                  <td><Link href={`/admin/commandes?q=${c.phone}`} className="text-amber hover:underline">{c.customer_name}</Link><span dir="ltr" className="block text-xs text-fg/40">{c.phone}{c.email ? ` · ${c.email}` : ""}</span></td>
                  <td>{c.governorate}</td>
                  <td className="text-end">{c.orders_count}</td>
                  <td className="text-end">{c.delivered_count}</td>
                  <td className="text-end">{formatTnd(c.delivered_total_tnd)}</td>
                  <td className="text-fg/50">{c.last_order_at && dt(c.last_order_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination page={page} totalPages={Math.ceil((count ?? 0) / PAGE)} href={(p) => `/admin/clients?${new URLSearchParams({ q, page: String(p) })}`} />
    </>
  );
}
