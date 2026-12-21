import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { CheckCircle2 } from "lucide-react";
import { createServiceClient } from "@/lib/supabase/service";
import { formatTnd } from "@/lib/money";
import { getPublicSettings, whatsappLink } from "@/lib/content";
import { getI18n } from "@/i18n/server";
import { fmt } from "@/i18n/config";
import { BOTTLE_COLORS, isBottleColor } from "@/lib/bottle";
import { ClearCart } from "@/app/(shop)/commande/confirmation/[reference]/ClearCart";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.confirmation.meta, robots: { index: false } };
}

type Confirmation = {
  reference: string;
  customer_first_name: string;
  governorate: string;
  subtotal_tnd: number;
  discount_tnd: number;
  shipping_fee_tnd: number;
  total_tnd: number;
  items: { name: string; volume_ml: number | null; quantity: number; line_total_tnd: number; bottle_color: string | null }[];
};

export default async function ConfirmationPage({ params }: PageProps<"/commande/confirmation/[reference]">) {
  const reference = decodeURIComponent((await params).reference).toUpperCase();
  // Détail visible uniquement par le navigateur qui a passé la commande (cookie httpOnly) : les références ne sont pas secrètes.
  const isOwner = (await cookies()).get("eclat_last_order")?.value === reference;
  let order: Confirmation | null = null;
  if (isOwner) {
    const { data } = await createServiceClient().rpc("order_confirmation", { p_reference: reference });
    order = data as unknown as Confirmation | null;
  }
  const [{ store }, { t }] = await Promise.all([getPublicSettings(), getI18n()]);
  const wa = whatsappLink(store.whatsapp, fmt(t.confirmation.waMsg, { ref: reference }));

  return (
    <div className="container-lux max-w-3xl py-16 lg:py-24">
      {isOwner && <ClearCart />}
      <div className="text-center">
        <span className="mx-auto grid size-24 place-items-center rounded-full bg-gold/15 ring-1 ring-gold/40"><CheckCircle2 className="size-12 text-gold" strokeWidth={1.2} /></span>
        <p className="eyebrow mt-6 text-amber">{t.confirmation.thanks}{order ? ` ${order.customer_first_name}` : ""}</p>
        <h1 className="mt-3 font-display text-5xl sm:text-6xl">{t.confirmation.title}</h1>
        <p className="mt-4 text-muted">
          {t.confirmation.ref} <strong className="text-fg" dir="ltr" data-testid="order-reference">{reference}</strong>. {t.confirmation.refText}
        </p>
      </div>

      {order && (
        <section className="mt-12 rounded-3xl border border-line bg-surface p-6 sm:p-8" aria-labelledby="recap-title">
          <h2 id="recap-title" className="font-display text-2xl">{t.summary.title}</h2>
          <ul className="mt-4 divide-y divide-line text-sm">
            {order.items.map((i, k) => (
              <li key={k} className="flex justify-between gap-4 py-2.5">
                <span className="flex items-center gap-2">{isBottleColor(i.bottle_color) && <span className="size-3 shrink-0 rounded-full ring-1 ring-fg/20" title={t.bottle.colors[i.bottle_color]} style={{ background: BOTTLE_COLORS[i.bottle_color].swatch }} />}{i.name}{i.volume_ml ? ` · ${i.volume_ml} ml` : ""}{isBottleColor(i.bottle_color) ? ` · ${t.bottle.colors[i.bottle_color]}` : ""} × {i.quantity}</span>
                <span>{formatTnd(i.line_total_tnd)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-1.5 border-t border-line pt-4 text-sm">
            <div className="flex justify-between"><dt>{t.summary.subtotal}</dt><dd>{formatTnd(order.subtotal_tnd)}</dd></div>
            {order.discount_tnd > 0 && <div className="flex justify-between text-success"><dt>{t.summary.discount}</dt><dd>−{formatTnd(order.discount_tnd)}</dd></div>}
            <div className="flex justify-between"><dt>{fmt(t.confirmation.shippingTo, { gov: order.governorate })}</dt><dd>{order.shipping_fee_tnd > 0 ? formatTnd(order.shipping_fee_tnd) : t.summary.free}</dd></div>
            <div className="flex justify-between pt-2 text-lg font-semibold"><dt>{t.confirmation.pay}</dt><dd>{formatTnd(order.total_tnd)}</dd></div>
          </dl>
        </section>
      )}

      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Link href="/suivi-commande" className="btn-gold">{t.confirmation.track}</Link>
        {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-ghost">{t.confirmation.whatsapp}</a>}
        <Link href="/boutique" className="btn-ghost">{t.confirmation.continue}</Link>
      </div>
    </div>
  );
}
