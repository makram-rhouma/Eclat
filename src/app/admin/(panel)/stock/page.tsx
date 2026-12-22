import Link from "next/link";
import { ArrowDownToLine, ArrowUpFromLine, ShoppingBag, SlidersHorizontal, Undo2, type LucideIcon } from "lucide-react";
import { PageHeader } from "@/components/admin/AdminShell";
import { EmptyState, StatCard } from "@/components/admin/ui";
import { ProductImage } from "@/components/brand/ProductImage";
import { StockAdjustForm } from "@/app/admin/(panel)/stock/StockAdjustForm";
import { requireStaff } from "@/lib/auth";
import { getAdminI18n } from "@/i18n/admin";
import { fmt } from "@/i18n/config";

export async function generateMetadata() {
  return { title: (await getAdminI18n()).t.nav.stock };
}

const MOVE_ICON: Record<string, LucideIcon> = { in: ArrowDownToLine, out: ArrowUpFromLine, reservation: ShoppingBag, release: Undo2, return: Undo2, correction: SlidersHorizontal };
const MOVE_TYPES = ["in", "out", "reservation", "release", "return", "correction"] as const;

export default async function StockPage({ searchParams }: PageProps<"/admin/stock">) {
  const { supabase } = await requireStaff();
  const sp = await searchParams;
  const { t, dt } = await getAdminI18n();
  const filtre = typeof sp.filtre === "string" ? sp.filtre : "";
  const q = typeof sp.q === "string" ? sp.q.trim().toLowerCase() : "";
  const type = typeof sp.type === "string" && (MOVE_TYPES as readonly string[]).includes(sp.type) ? (sp.type as (typeof MOVE_TYPES)[number]) : "";

  let movesQuery = supabase.from("stock_movements")
    .select("id, movement_type, quantity_delta, reason, created_at, variant:product_variants(sku, volume_ml, product:products(name)), order:orders(id, order_number)")
    .order("created_at", { ascending: false }).limit(50);
  if (type) movesQuery = movesQuery.eq("movement_type", type);
  const [{ data: variants }, { data: moves }] = await Promise.all([
    supabase.from("product_variants").select("id, sku, volume_ml, stock_qty, low_stock_threshold, is_active, product:products(name, status, theme, images:product_images(storage_path, is_primary))").order("stock_qty"),
    movesQuery,
  ]);
  const all = (variants ?? []).filter((v) => v.product?.status !== "archived");
  const active = all.filter((v) => v.is_active);
  const stats = { units: active.reduce((s, v) => s + Math.max(0, v.stock_qty), 0), low: active.filter((v) => v.stock_qty > 0 && v.stock_qty <= v.low_stock_threshold).length, out: active.filter((v) => v.stock_qty <= 0).length };
  let rows = all;
  if (filtre === "alerte") rows = rows.filter((v) => v.stock_qty <= v.low_stock_threshold);
  if (filtre === "rupture") rows = rows.filter((v) => v.stock_qty <= 0);
  if (q) rows = rows.filter((v) => `${v.product?.name} ${v.sku}`.toLowerCase().includes(q));
  const typeHref = (k: string) => `/admin/stock?${new URLSearchParams({ ...(q && { q }), ...(filtre && { filtre }), ...(k && { type: k }) })}#mouvements`;

  return (
    <>
      <PageHeader title={t.nav.stock} description={t.stock.description} />
      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <StatCard label={t.stock.units} value={String(stats.units)} />
        <StatCard label={t.stock.lowCount} value={String(stats.low)} tone={stats.low ? "warn" : "default"} />
        <StatCard label={t.stock.outCount} value={String(stats.out)} tone={stats.out ? "warn" : "default"} />
      </div>

      <form className="a-card mb-4 flex flex-wrap items-end gap-3 p-4">
        <div className="min-w-48 flex-1"><label htmlFor="q" className="a-label">{t.stock.search}</label><input id="q" name="q" defaultValue={q} className="a-field" /></div>
        <div><label htmlFor="filtre" className="a-label">{t.stock.show}</label><select id="filtre" name="filtre" defaultValue={filtre} className="a-field"><option value="">{t.stock.allVariants}</option><option value="alerte">{t.stock.low}</option><option value="rupture">{t.stock.out}</option></select></div>
        <button className="a-btn-gold">{t.common.filter}</button>
        <Link href="/admin/stock" className="a-btn">{t.common.clear}</Link>
      </form>

      {rows.length === 0 ? <EmptyState title={t.stock.empty} text={t.stock.emptyText} /> : (
        <ul className="grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
          {rows.map((v) => {
            const state = v.stock_qty <= 0 ? "out" : v.stock_qty <= v.low_stock_threshold ? "low" : "ok";
            const tone = { out: "text-red-700 dark:text-red-300", low: "text-amber-700 dark:text-amber-300", ok: "text-emerald-700 dark:text-emerald-300" }[state];
            const bar = { out: "bg-red-500", low: "bg-amber-500", ok: "bg-emerald-500" }[state];
            const pct = Math.min(100, Math.max(0, (v.stock_qty / Math.max(v.low_stock_threshold * 4, v.stock_qty, 1)) * 100));
            const img = v.product?.images.find((i) => i.is_primary) ?? v.product?.images[0];
            return (
              <li key={v.id} className={`a-card flex flex-col gap-4 p-4 ${v.is_active ? "" : "opacity-50"}`}>
                <div className="flex items-start gap-3">
                  <span className="relative h-16 w-13 shrink-0 overflow-hidden rounded-md bg-fg/5"><ProductImage path={img?.storage_path} alt="" theme={v.product?.theme} sizes="52px" /></span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{v.product?.name}{v.volume_ml ? ` · ${v.volume_ml} ml` : ""}</p>
                    <p className="text-xs text-fg/40">{v.sku}{!v.is_active && ` ${t.stock.inactive}`}</p>
                    <span className={`mt-1.5 inline-block rounded-full bg-current/10 px-2 py-0.5 text-[11px] font-medium ${tone}`}>{t.stock.badge[state]}</span>
                  </div>
                  <p className={`font-display text-4xl leading-none tabular-nums ${tone}`} data-testid={`stock-${v.sku}`}>{v.stock_qty}</p>
                </div>
                <div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-fg/8"><div className={`h-full rounded-full ${bar}`} style={{ width: `${pct}%` }} /></div>
                  <p className="mt-1 text-[11px] text-fg/40">{fmt(t.stock.thresholdHint, { n: v.low_stock_threshold })}</p>
                </div>
                <StockAdjustForm variantId={v.id} sku={v.sku} />
              </li>
            );
          })}
        </ul>
      )}

      <section id="mouvements" className="a-card mt-6 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-semibold">{t.stock.moves}</h2>
          <nav className="flex flex-wrap gap-1.5" aria-label={t.common.type}>
            {["", ...MOVE_TYPES].map((k) => (
              <Link key={k || "all"} href={typeHref(k)} aria-current={type === k ? "true" : undefined} className={`rounded-full border px-3 py-1 text-xs transition-colors ${type === k ? "border-amber bg-amber/10 text-amber" : "border-fg/10 text-fg/60 hover:text-fg"}`}>{k ? t.stock.move[k] : t.common.all}</Link>
            ))}
          </nav>
        </div>
        {(moves ?? []).length === 0 ? <p className="mt-4 text-sm text-fg/50">{t.stock.noMoves}</p> : (
          <ol className="mt-4 divide-y divide-fg/8">
            {(moves ?? []).map((m) => {
              const Icon = MOVE_ICON[m.movement_type] ?? SlidersHorizontal;
              const plus = m.quantity_delta > 0;
              return (
                <li key={m.id} className="flex items-center gap-3 py-3">
                  <span className={`grid size-9 shrink-0 place-items-center rounded-full ${plus ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "bg-red-500/10 text-red-700 dark:text-red-300"}`}><Icon className="size-4" /></span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm"><span className="font-medium">{m.variant?.product?.name}{m.variant?.volume_ml ? ` · ${m.variant.volume_ml} ml` : ""}</span> <span className="text-fg/40">— {t.stock.move[m.movement_type]}</span></p>
                    <p className="truncate text-xs text-fg/50">{m.order ? <Link href={`/admin/commandes/${m.order.id}`} className="underline hover:text-amber">{m.reason}</Link> : m.reason} · {m.variant?.sku}</p>
                  </div>
                  <div className="text-end">
                    <p dir="ltr" className={`font-semibold tabular-nums ${plus ? "text-emerald-700 dark:text-emerald-300" : "text-red-700 dark:text-red-300"}`}>{plus ? `+${m.quantity_delta}` : m.quantity_delta}</p>
                    <p className="text-[11px] whitespace-nowrap text-fg/40">{dt(m.created_at)}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </>
  );
}
