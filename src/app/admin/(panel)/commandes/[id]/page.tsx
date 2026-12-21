import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/admin/AdminShell";
import { StatusPill } from "@/components/admin/ui";
import { OrderActions } from "@/app/admin/(panel)/commandes/[id]/OrderActions";
import { PrintButton } from "@/app/admin/(panel)/commandes/[id]/PrintButton";
import { requireStaff } from "@/lib/auth";
import { allowedTransitions } from "@/lib/orders";
import { BOTTLE_COLORS, isBottleColor } from "@/lib/bottle";
import { formatTnd } from "@/lib/money";
import { whatsappLink } from "@/lib/content";
import { getAdminI18n } from "@/i18n/admin";
import { fmt } from "@/i18n/config";
import { getI18n } from "@/i18n/server";

export async function generateMetadata() {
  return { title: (await getAdminI18n()).t.order.meta };
}

export default async function OrderDetailPage({ params }: PageProps<"/admin/commandes/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const { supabase, role } = await requireStaff();
  const [{ t, dt }, { t: shop }] = await Promise.all([getAdminI18n(), getI18n()]);
  const { data: o } = await supabase
    .from("orders")
    .select("*, items:order_items(id, product_name_snapshot, sku_snapshot, volume_snapshot, unit_price_tnd, quantity, line_total_tnd, bottle_color), history:order_status_history(id, old_status, new_status, note, created_at), coupon:coupons(code)")
    .eq("id", id)
    .maybeSingle();
  if (!o) notFound();
  const history = [...o.history].sort((a, b) => a.created_at.localeCompare(b.created_at));
  const wa = whatsappLink(`216${o.phone}`, fmt(t.order.waMsg, { name: o.customer_name.split(" ")[0]!, ref: o.order_number }));

  return (
    <>
      <Link href="/admin/commandes" className="mb-4 inline-flex items-center gap-1 text-sm text-fg/50 hover:text-fg print:hidden"><ArrowLeft className="size-4 rtl:-scale-x-100" /> {t.nav.orders}</Link>
      <PageHeader title={fmt(t.order.title, { ref: o.order_number })} description={fmt(t.order.received, { date: dt(o.created_at), pay: o.payment_status === "paid" ? t.order.paid : o.payment_status === "refunded" ? t.order.refunded : t.order.unpaid })} actions={<><StatusPill status={o.order_status} /><PrintButton /></>} />

      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <section className="a-card overflow-x-auto p-5">
            <h2 className="text-sm font-semibold">{t.order.items}</h2>
            <table className="a-table mt-3 min-w-[520px]">
              <thead><tr><th>{t.common.product}</th><th>{t.order.bottle}</th><th>SKU</th><th className="text-end">{t.common.price}</th><th className="text-end">{t.common.qty}</th><th className="text-end">{t.common.total}</th></tr></thead>
              <tbody>
                {o.items.map((i) => (
                  <tr key={i.id}><td>{i.product_name_snapshot}{i.volume_snapshot ? ` · ${i.volume_snapshot} ml` : ""}</td><td data-testid="bottle-color">{isBottleColor(i.bottle_color) ? <span className="inline-flex items-center gap-2"><span aria-hidden className="size-3.5 rounded-full border border-fg/20" style={{ background: BOTTLE_COLORS[i.bottle_color].swatch }} />{shop.bottle.colors[i.bottle_color]}</span> : <span className="text-fg/40">—</span>}</td><td className="text-fg/50">{i.sku_snapshot}</td><td className="text-end">{formatTnd(i.unit_price_tnd)}</td><td className="text-end">{i.quantity}</td><td className="text-end">{formatTnd(i.line_total_tnd)}</td></tr>
                ))}
              </tbody>
            </table>
            <dl className="mt-4 ms-auto max-w-xs space-y-1 text-sm">
              <div className="flex justify-between"><dt className="text-fg/50">{t.order.subtotal}</dt><dd>{formatTnd(o.subtotal_tnd)}</dd></div>
              {o.discount_tnd > 0 && <div className="flex justify-between"><dt className="text-fg/50">{t.order.discount} {o.coupon?.code && `(${o.coupon.code})`}</dt><dd>−{formatTnd(o.discount_tnd)}</dd></div>}
              <div className="flex justify-between"><dt className="text-fg/50">{t.order.shipping}</dt><dd>{formatTnd(o.shipping_fee_tnd)}</dd></div>
              <div className="flex justify-between border-t border-fg/10 pt-2 text-base font-semibold"><dt>{t.order.toCollect}</dt><dd>{formatTnd(o.total_tnd)}</dd></div>
            </dl>
          </section>

          <section className="a-card p-5">
            <h2 className="text-sm font-semibold">{t.order.history}</h2>
            <ol className="mt-3 space-y-3 border-s border-fg/10 ps-4">
              {history.map((h) => (
                <li key={h.id} className="text-sm">
                  <p><span className="text-fg/45">{dt(h.created_at)} · </span>{h.old_status ? `${t.status[h.old_status]} → ` : ""}<strong>{t.status[h.new_status]}</strong></p>
                  {h.note && <p className="text-fg/55">{h.note}</p>}
                </li>
              ))}
            </ol>
            {o.stock_released_at && <p className="mt-4 text-xs text-fg/45">{fmt(t.order.released, { date: dt(o.stock_released_at) })}</p>}
          </section>
        </div>

        <div className="space-y-6">
          <section className="a-card p-5 print:hidden">
            <h2 className="text-sm font-semibold">{t.order.processing}</h2>
            <OrderActions orderId={o.id} transitions={allowedTransitions(o.order_status, role)} />
          </section>
          <section className="a-card p-5 text-sm">
            <h2 className="font-semibold">{t.order.customer}</h2>
            <dl className="mt-3 space-y-2">
              <div><dt className="text-xs text-fg/45">{t.common.name}</dt><dd>{o.customer_name}</dd></div>
              <div><dt className="text-xs text-fg/45">{t.common.phone}</dt><dd><a href={`tel:+216${o.phone}`} dir="ltr" className="text-amber hover:underline">{o.phone}</a>{wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="ms-3 text-xs text-fg/50 underline print:hidden">WhatsApp</a>}</dd></div>
              {o.email && <div><dt className="text-xs text-fg/45">{t.common.email}</dt><dd>{o.email}</dd></div>}
              <div><dt className="text-xs text-fg/45">{t.order.address}</dt><dd>{o.address}<br />{[o.delegation, o.governorate].filter(Boolean).join(", ")}</dd></div>
              {o.landmark && <div><dt className="text-xs text-fg/45">{t.order.landmark}</dt><dd>{o.landmark}</dd></div>}
              {o.customer_note && <div><dt className="text-xs text-fg/45">{t.order.note}</dt><dd>{o.customer_note}</dd></div>}
            </dl>
          </section>
        </div>
      </div>
    </>
  );
}
