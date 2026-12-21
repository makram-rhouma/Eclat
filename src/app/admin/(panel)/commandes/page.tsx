import Link from "next/link";
import { Download } from "lucide-react";
import { PageHeader } from "@/components/admin/AdminShell";
import { EmptyState, StatusPill } from "@/components/admin/ui";
import { Pagination } from "@/components/admin/Pagination";
import { EDITOR_ROLES, requireStaff } from "@/lib/auth";
import { ORDER_STATUS_LABEL, type OrderStatus } from "@/lib/orders";
import { formatTnd } from "@/lib/money";
import { ordersQuery, parseOrderFilters } from "@/lib/admin-orders";
import { getAdminI18n } from "@/i18n/admin";
import { fmt } from "@/i18n/config";

export async function generateMetadata() {
  return { title: (await getAdminI18n()).t.nav.orders };
}
const PAGE = 25;

type Row = { id: string; order_number: string; customer_name: string; phone: string; governorate: string; total_tnd: number; order_status: OrderStatus; created_at: string };

export default async function OrdersPage({ searchParams }: PageProps<"/admin/commandes">) {
  const session = await requireStaff();
  const sp = await searchParams;
  const { t, dt } = await getAdminI18n();
  const f = parseOrderFilters(sp);
  const [{ data, count, error }, zones] = await Promise.all([
    ordersQuery(session.supabase, f, "id, order_number, customer_name, phone, governorate, total_tnd, order_status, created_at", { count: "exact" }).range((f.page - 1) * PAGE, f.page * PAGE - 1),
    session.supabase.from("shipping_zones").select("governorate").is("delegation", null).order("governorate"),
  ]);
  const rows = (data ?? []) as unknown as Row[];
  const qs = (page: number) => {
    const p = new URLSearchParams(Object.entries({ ...f, page: String(page) }).filter(([, v]) => v !== undefined) as [string, string][]);
    return `/admin/commandes?${p}`;
  };
  const exportQs = new URLSearchParams(Object.entries(f).filter(([k, v]) => k !== "page" && v !== undefined) as [string, string][]);

  return (
    <>
      <PageHeader
        title={t.nav.orders}
        description={fmt(t.orders.count, { n: count ?? 0 })}
        actions={EDITOR_ROLES.includes(session.role) && <a href={`/admin/commandes/export?${exportQs}`} className="a-btn"><Download className="size-4" /> {t.orders.export}</a>}
      />
      <form className="a-card mb-4 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr_auto] lg:items-end">
        <div><label htmlFor="q" className="a-label">{t.orders.searchLabel}</label><input id="q" name="q" defaultValue={f.q} className="a-field" /></div>
        <div>
          <label htmlFor="statut" className="a-label">{t.common.status}</label>
          <select id="statut" name="statut" defaultValue={f.statut ?? ""} className="a-field">
            <option value="">{t.common.all}</option>
            {Object.keys(ORDER_STATUS_LABEL).map((k) => <option key={k} value={k}>{t.status[k]}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="gouvernorat" className="a-label">{t.common.governorate}</label>
          <select id="gouvernorat" name="gouvernorat" defaultValue={f.gouvernorat ?? ""} className="a-field">
            <option value="">{t.common.all}</option>
            {zones.data?.map((z) => <option key={z.governorate}>{z.governorate}</option>)}
          </select>
        </div>
        <div><label htmlFor="du" className="a-label">{t.orders.from}</label><input id="du" name="du" type="date" defaultValue={f.du} className="a-field" /></div>
        <div><label htmlFor="au" className="a-label">{t.orders.to}</label><input id="au" name="au" type="date" defaultValue={f.au} className="a-field" /></div>
        <div className="flex gap-2"><button className="a-btn-gold">{t.common.filter}</button><Link href="/admin/commandes" className="a-btn">{t.common.clear}</Link></div>
      </form>

      {error ? (
        <p role="alert" className="a-card p-5 text-sm text-red-700 dark:text-red-300">{t.common.loadError} <Link href="/admin/commandes" className="underline">{t.common.retry}</Link></p>
      ) : rows.length === 0 ? (
        <EmptyState title={t.orders.empty} text={t.orders.emptyText} />
      ) : (
        <div className="a-card overflow-x-auto">
          <table className="a-table min-w-[760px]">
            <thead><tr><th>{t.common.reference}</th><th>{t.common.client}</th><th>{t.common.governorate}</th><th>{t.common.date}</th><th className="text-end">{t.common.total}</th><th>{t.common.status}</th></tr></thead>
            <tbody>
              {rows.map((o) => (
                <tr key={o.id} className="hover:bg-fg/3">
                  <td><Link href={`/admin/commandes/${o.id}`} className="font-medium text-amber hover:underline">{o.order_number}</Link></td>
                  <td>{o.customer_name}<span dir="ltr" className="block text-xs text-fg/40">{o.phone}</span></td>
                  <td>{o.governorate}</td>
                  <td className="text-fg/60">{dt(o.created_at)}</td>
                  <td className="text-end">{formatTnd(o.total_tnd)}</td>
                  <td><StatusPill status={o.order_status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination page={f.page} totalPages={Math.ceil((count ?? 0) / PAGE)} href={qs} />
    </>
  );
}
