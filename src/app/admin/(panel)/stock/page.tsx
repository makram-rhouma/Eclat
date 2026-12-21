import Link from "next/link";
import { PageHeader } from "@/components/admin/AdminShell";
import { EmptyState } from "@/components/admin/ui";
import { StockAdjustForm } from "@/app/admin/(panel)/stock/StockAdjustForm";
import { requireStaff } from "@/lib/auth";
import { getAdminI18n } from "@/i18n/admin";

export async function generateMetadata() {
  return { title: (await getAdminI18n()).t.nav.stock };
}


export default async function StockPage({ searchParams }: PageProps<"/admin/stock">) {
  const { supabase } = await requireStaff();
  const sp = await searchParams;
  const { t, dt } = await getAdminI18n();
  const filtre = typeof sp.filtre === "string" ? sp.filtre : "";
  const q = typeof sp.q === "string" ? sp.q.trim().toLowerCase() : "";

  const [{ data: variants }, { data: moves }] = await Promise.all([
    supabase.from("product_variants").select("id, sku, volume_ml, stock_qty, low_stock_threshold, is_active, product:products(name, status)").order("stock_qty"),
    supabase.from("stock_movements").select("id, movement_type, quantity_delta, reason, created_at, variant:product_variants(sku), order:orders(id, order_number)").order("created_at", { ascending: false }).limit(40),
  ]);
  let rows = (variants ?? []).filter((v) => v.product?.status !== "archived");
  if (filtre === "alerte") rows = rows.filter((v) => v.stock_qty <= v.low_stock_threshold);
  if (filtre === "rupture") rows = rows.filter((v) => v.stock_qty <= 0);
  if (q) rows = rows.filter((v) => `${v.product?.name} ${v.sku}`.toLowerCase().includes(q));

  return (
    <>
      <PageHeader title={t.nav.stock} description={t.stock.description} />
      <form className="a-card mb-4 flex flex-wrap items-end gap-3 p-4">
        <div className="min-w-48 flex-1"><label htmlFor="q" className="a-label">{t.stock.search}</label><input id="q" name="q" defaultValue={q} className="a-field" /></div>
        <div><label htmlFor="filtre" className="a-label">{t.stock.show}</label><select id="filtre" name="filtre" defaultValue={filtre} className="a-field"><option value="">{t.stock.allVariants}</option><option value="alerte">{t.stock.low}</option><option value="rupture">{t.stock.out}</option></select></div>
        <button className="a-btn-gold">{t.common.filter}</button>
        <Link href="/admin/stock" className="a-btn">{t.common.clear}</Link>
      </form>

      {rows.length === 0 ? <EmptyState title={t.stock.empty} text={t.stock.emptyText} /> : (
        <div className="a-card overflow-x-auto">
          <table className="a-table min-w-[860px]">
            <thead><tr><th>{t.common.product}</th><th>SKU</th><th className="text-end">{t.common.stock}</th><th className="text-end">{t.stock.threshold}</th><th>{t.stock.adjust}</th></tr></thead>
            <tbody>
              {rows.map((v) => (
                <tr key={v.id} className={v.is_active ? "" : "opacity-50"}>
                  <td>{v.product?.name}{v.volume_ml ? ` · ${v.volume_ml} ml` : ""}{!v.is_active && <span className="ms-2 text-xs">{t.stock.inactive}</span>}</td>
                  <td className="text-fg/50">{v.sku}</td>
                  <td className={`text-end font-semibold ${v.stock_qty <= 0 ? "text-red-700 dark:text-red-300" : v.stock_qty <= v.low_stock_threshold ? "text-amber-700 dark:text-amber-300" : ""}`} data-testid={`stock-${v.sku}`}>{v.stock_qty}</td>
                  <td className="text-end text-fg/50">{v.low_stock_threshold}</td>
                  <td><StockAdjustForm variantId={v.id} sku={v.sku} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <section className="a-card mt-6 overflow-x-auto p-5">
        <h2 className="text-sm font-semibold">{t.stock.moves}</h2>
        <table className="a-table mt-3 min-w-[640px]">
          <thead><tr><th>{t.common.date}</th><th>SKU</th><th>{t.common.type}</th><th className="text-end">{t.stock.delta}</th><th>{t.common.reason}</th></tr></thead>
          <tbody>
            {(moves ?? []).map((m) => (
              <tr key={m.id}>
                <td className="text-fg/50">{dt(m.created_at)}</td>
                <td>{m.variant?.sku}</td>
                <td>{t.stock.move[m.movement_type]}</td>
                <td dir="ltr" className={`text-end ${m.quantity_delta < 0 ? "text-red-700 dark:text-red-300" : "text-emerald-700 dark:text-emerald-300"}`}>{m.quantity_delta > 0 ? `+${m.quantity_delta}` : m.quantity_delta}</td>
                <td className="text-fg/70">{m.order ? <Link href={`/admin/commandes/${m.order.id}`} className="underline">{m.reason}</Link> : m.reason}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
