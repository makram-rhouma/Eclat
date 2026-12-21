import { PageHeader } from "@/components/admin/AdminShell";
import { PeriodPicker } from "@/components/admin/PeriodPicker";
import { SalesChart } from "@/components/admin/SalesChart";
import { StatCard } from "@/components/admin/ui";
import { EDITOR_ROLES, requireStaff } from "@/lib/auth";
import { formatTnd, toMillimes } from "@/lib/money";
import { COUNTED, parsePeriod, periodStart, salesByDay, summarize } from "@/lib/reports";
import { getAdminI18n } from "@/i18n/admin";
import { getI18n } from "@/i18n/server";
import { isBottleColor } from "@/lib/bottle";

export async function generateMetadata() {
  return { title: (await getAdminI18n()).t.nav.reports };
}

export default async function ReportsPage({ searchParams }: PageProps<"/admin/rapports">) {
  const { supabase } = await requireStaff(EDITOR_ROLES);
  const [{ t }, { t: shop }] = await Promise.all([getAdminI18n(), getI18n()]);
  const days = parsePeriod((await searchParams).periode);
  const from = periodStart(days).toISOString();
  const [{ data: orders }, { data: items }] = await Promise.all([
    supabase.from("orders").select("id, total_tnd, order_status, created_at").gte("created_at", from),
    supabase.from("order_items").select("product_name_snapshot, bottle_color, quantity, line_total_tnd, product:products(category:categories(name)), order:orders!inner(created_at, order_status)").gte("order.created_at", from),
  ]);
  const s = summarize(orders ?? []);

  const byProduct = new Map<string, { qty: number; m: number }>();
  const byCollection = new Map<string, { qty: number; m: number }>();
  const byColor = new Map<string, { qty: number; m: number }>();
  for (const it of items ?? []) {
    if (!COUNTED.includes(it.order.order_status)) continue;
    const add = (map: Map<string, { qty: number; m: number }>, k: string) => {
      const cur = map.get(k) ?? { qty: 0, m: 0 };
      map.set(k, { qty: cur.qty + it.quantity, m: cur.m + toMillimes(it.line_total_tnd) });
    };
    add(byProduct, it.product_name_snapshot);
    add(byCollection, it.product?.category?.name ?? t.reports.noCategory);
    add(byColor, isBottleColor(it.bottle_color) ? shop.bottle.colors[it.bottle_color] : t.reports.noColor);
  }
  const table = (title: string, map: Map<string, { qty: number; m: number }>) => (
    <section className="a-card overflow-x-auto p-5">
      <h2 className="text-sm font-semibold">{title}</h2>
      {map.size ? (
        <table className="a-table mt-3">
          <thead><tr><th>{t.common.name}</th><th className="text-end">{t.common.quantity}</th><th className="text-end">{t.common.amount}</th></tr></thead>
          <tbody>{[...map.entries()].sort((a, b) => b[1].m - a[1].m).map(([k, v]) => <tr key={k}><td>{k}</td><td className="text-end">{v.qty}</td><td className="text-end">{formatTnd(v.m / 1000)}</td></tr>)}</tbody>
        </table>
      ) : <p className="mt-4 text-sm text-fg/45">{t.reports.empty}</p>}
    </section>
  );

  return (
    <>
      <PageHeader title={t.nav.reports} description={t.reports.description} actions={<PeriodPicker current={days} basePath="/admin/rapports" />} />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard label={t.reports.received} value={String(s.received)} />
        <StatCard label={t.reports.confirmed} value={String(s.confirmed)} />
        <StatCard label={t.reports.delivered} value={String(s.delivered)} />
        <StatCard label={t.reports.revenue} value={formatTnd(s.deliveredRevenue)} />
        <StatCard label={t.reports.basket} value={formatTnd(s.averageBasket)} />
        <StatCard label={t.reports.cancelRate} value={`${Math.round(s.cancellationRate * 100)} %`} hint={t.reports.cancelHint} />
      </div>
      <section className="a-card mt-6 p-5"><h2 className="text-sm font-semibold">{t.reports.byDay}</h2><div className="mt-4"><SalesChart data={salesByDay(orders ?? [], days)} /></div></section>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {table(t.reports.byProduct, byProduct)}
        {table(t.reports.byCollection, byCollection)}
        {table(t.reports.byColor, byColor)}
      </div>
    </>
  );
}
