"use client";

import { useActionState } from "react";
import { trackOrder, type TrackingResult } from "@/features/checkout/actions";
import { OrderStatusTimeline } from "@/components/storefront/OrderStatusTimeline";
import { formatTnd } from "@/lib/money";
import { useI18n } from "@/i18n/client";
import { LOCALE_META, fmt } from "@/i18n/config";

export function TrackingForm() {
  const { t, locale } = useI18n();
  const [state, action, pending] = useActionState<TrackingResult, FormData>(trackOrder, {});
  return (
    <>
      <form action={action} className="mt-8 grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end" noValidate>
        <div>
          <label htmlFor="reference" className="label">{t.tracking.reference}</label>
          <input id="reference" name="reference" required placeholder="EC261221-1001" dir="ltr" className="field text-start uppercase" autoComplete="off" />
        </div>
        <div>
          <label htmlFor="phone" className="label">{t.tracking.phone}</label>
          <input id="phone" name="phone" type="tel" inputMode="tel" required placeholder="22 123 456" dir="ltr" className="field text-start" autoComplete="tel" />
        </div>
        <button className="btn-dark" disabled={pending}>{pending ? t.tracking.searching : t.tracking.submit}</button>
      </form>
      <div aria-live="polite" className="mt-8">
        {state.error && <p role="alert" className="rounded-2xl border border-danger/30 bg-danger/8 p-4 text-sm text-danger">{t.errors[state.error] ?? t.errors.GENERIC}</p>}
        {state.order && (
          <section className="rounded-3xl border border-line bg-surface p-6 sm:p-8" data-testid="tracking-result">
            <div className="flex flex-wrap justify-between gap-3">
              <h2 className="font-display text-3xl">{fmt(t.tracking.order, { ref: state.order.reference })}</h2>
              <p className="text-sm text-muted">
                {new Date(state.order.created_at).toLocaleDateString(LOCALE_META[locale].intl, { dateStyle: "long" })} · {fmt(t.tracking.items, { n: state.order.item_count })} · {formatTnd(state.order.total_tnd)}
              </p>
            </div>
            <OrderStatusTimeline status={state.order.status} history={state.order.history} />
          </section>
        )}
      </div>
    </>
  );
}
