import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { PageHeader } from "@/components/admin/AdminShell";
import { SalesChart } from "@/components/admin/SalesChart";
import { PeriodPicker } from "@/components/admin/PeriodPicker";
import { StatCard, StatusPill } from "@/components/admin/ui";
import { requireStaff } from "@/lib/auth";
import { formatTnd, toMillimes } from "@/lib/money";
import { parsePeriod, periodStart, salesByDay, summarize, tunisDay, COUNTED } from "@/lib/reports";
import { emailConfigured } from "@/features/checkout/email";
import { getAdminI18n } from "@/i18n/admin";
import { fmt } from "@/i18n/config";

export async function generateMetadata() {
  return { title: (await getAdminI18n()).t.nav.dashboard };
}

export default async function DashboardPage({ searchParams }: PageProps<"/admin/dashboard">) {
  const { supabase } = await requireStaff();
  const { t, dt } = await getAdminI18n();
  const sp = await searchParams;
  const days = parsePeriod(sp.periode);
  const from = periodStart(days).toISOString();

  const [ordersRes, recentRes, itemsRes, variantsRes] = await Promise.all([
    supabase.from("orders").select("id, total_tnd, order_status, created_at").gte("created_at", from),
    supabase.from("orders").select("id, order_number, customer_name, governorate, total_tnd, order_status, created_at").order("created_at", { ascending: false }).limit(8),
    supabase.from("order_items").select("product_name_snapshot, quantity, line_total_tnd, order:orders!inner(created_at, order_status)").gte("order.created_at", from),
    supabase.from("product_variants").select("id, sku, stock_qty, low_stock_threshold, volume_ml, is_active, product:products(id, name, status)").eq("is_active", true),
  ]);
  const orders = ordersRes.data ?? [];
  const today = tunisDay(new Date());
  const todayCount = orders.filter((o) => tunisDay(o.created_at) === today).length;
  const { count: toProcess } = await supabase.from("orders").select("id", { count: "exact", head: true }).in("order_status", ["pending", "confirmed", "preparing"]);
  const stats = summarize(orders);
  const lowStock = (variantsRes.data ?? []).filter((v) => v.product?.status !== "archived" && v.stock_qty <= v.low_stock_threshold).sort((a, b) => a.stock_qty - b.stock_qty);

  const top = new Map<string, { qty: number; millimes: number }>();
  for (const it of itemsRes.data ?? []) {
    if (!COUNTED.includes(it.order.order_status)) continue;
    const cur = top.get(it.product_name_snapshot) ?? { qty: 0, millimes: 0 };
    top.set(it.product_name_snapshot, { qty: cur.qty + it.quantity, millimes: cur.millimes + toMillimes(it.line_total_tnd) });
  }
  const topProducts = [...top.entries()].sort((a, b) => b[1].qty - a[1].qty).slice(0, 5);
  const showRefus = sp.refus === "1";

  return (
    <>
      <PageHeader title={t.nav.dashboard} description={t.dash.description} actions={<PeriodPicker current={days} basePath="/admin/dashboard" />} />
      {showRefus && <p role="alert" className="mb-4 rounded-md bg-red-500/15 px-4 py-3 text-sm text-red-700 dark:text-red-200">{t.dash.denied}</p>}
      {!emailConfigured() && (
        <p className="mb-4 flex items-center gap-2 rounded-md border border-amber-400/20 bg-amber-400/8 px-4 py-3 text-sm text-amber-700 dark:text-amber-200">
          <AlertTriangle className="size-4 shrink-0" /> {t.dash.emailOff}
        </p>
      )}

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard label={t.dash.today} value={String(todayCount)} />
        <StatCard label={t.dash.toProcess} value={String(toProcess ?? 0)} hint={t.dash.toProcessHint} tone={(toProcess ?? 0) > 0 ? "warn" : "default"} />
        <StatCard label={fmt(t.dash.revenue, { n: days })} value={formatTnd(stats.deliveredRevenue)} hint={fmt(t.dash.deliveredCount, { n: stats.delivered })} />
        <StatCard label={t.dash.lowStock} value={String(lowStock.length)} hint={t.dash.lowStockHint} tone={lowStock.length > 0 ? "warn" : "default"} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <section className="a-card p-5">
          <h2 className="text-sm font-semibold">{fmt(t.dash.salesByDay, { n: days })}</h2>
          <p className="text-xs text-fg/45">{t.dash.salesHint}</p>
          <div className="mt-4"><SalesChart data={salesByDay(orders, days)} /></div>
        </section>
        <section className="a-card p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">{t.dash.recent}</h2>
            <Link href="/admin/commandes" className="text-xs text-amber hover:underline">{t.common.seeAll}</Link>
          </div>
          {recentRes.data?.length ? (
            <ul className="mt-3 divide-y divide-fg/6">
              {recentRes.data.map((o) => (
                <li key={o.id}>
                  <Link href={`/admin/commandes/${o.id}`} className="flex items-center justify-between gap-3 py-2.5 hover:text-amber">
                    <span className="min-w-0">
                      <span className="block truncate text-sm">{o.order_number} · {o.customer_name}</span>
                      <span className="block text-xs text-fg/45">{o.governorate} · {dt(o.created_at)}</span>
                    </span>
                    <span className="flex shrink-0 flex-col items-end gap-1">
                      <span className="text-sm">{formatTnd(o.total_tnd)}</span>
                      <StatusPill status={o.order_status} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : <p className="mt-6 text-sm text-fg/45">{t.dash.noOrders}</p>}
        </section>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="a-card p-5">
          <h2 className="text-sm font-semibold">{fmt(t.dash.top, { n: days })}</h2>
          {topProducts.length ? (
            <table className="a-table mt-3">
              <thead><tr><th>{t.common.product}</th><th className="text-end">{t.common.qty}</th><th className="text-end">{t.common.amount}</th></tr></thead>
              <tbody>{topProducts.map(([name, v]) => <tr key={name}><td>{name}</td><td className="text-end">{v.qty}</td><td className="text-end">{formatTnd(v.millimes / 1000)}</td></tr>)}</tbody>
            </table>
          ) : <p className="mt-4 text-sm text-fg/45">{t.dash.noSales}</p>}
        </section>
        <section className="a-card p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">{t.dash.stockAlerts}</h2>
            <Link href="/admin/stock?filtre=alerte" className="text-xs text-amber hover:underline">{t.dash.manageStock}</Link>
          </div>
          {lowStock.length ? (
            <ul className="mt-3 divide-y divide-fg/6 text-sm">
              {lowStock.slice(0, 8).map((v) => (
                <li key={v.id} className="flex justify-between gap-3 py-2">
                  <span className="truncate">{v.product?.name} {v.volume_ml ? `· ${v.volume_ml} ml` : ""} <span className="text-fg/40">({v.sku})</span></span>
                  <span className={v.stock_qty <= 0 ? "text-red-700 dark:text-red-300" : "text-amber-700 dark:text-amber-300"}>{v.stock_qty <= 0 ? t.dash.outOfStock : fmt(t.dash.left, { n: v.stock_qty })}</span>
                </li>
              ))}
            </ul>
          ) : <p className="mt-4 text-sm text-fg/45">{t.dash.noAlerts}</p>}
        </section>
      </div>
    </>
  );
}
