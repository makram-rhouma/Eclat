"use client";

import { useState, useTransition } from "react";
import { createCoupon, deleteCoupon, toggleCoupon } from "@/features/admin/catalog-actions";
import type { ActionState } from "@/features/admin/helpers";
import { useFormAction } from "@/components/admin/useFormAction";
import { ActionMessage } from "@/components/admin/ui";
import { useAdminI18n } from "@/i18n/admin/client";

export function CouponCreateForm() {
  const [state, onSubmit, pending] = useFormAction(createCoupon, (f) => f.reset());
  const { t } = useAdminI18n();
  return (
    <form onSubmit={onSubmit} className="a-card space-y-3 self-start p-5">
      <h2 className="text-sm font-semibold">{t.promo.new}</h2>
      <div><label htmlFor="code" className="a-label">{t.promo.code}</label><input id="code" name="code" required className="a-field uppercase" /></div>
      <div className="grid grid-cols-2 gap-3">
        <div><label htmlFor="discount_type" className="a-label">{t.common.type}</label><select id="discount_type" name="discount_type" className="a-field"><option value="percent">{t.promo.percent}</option><option value="fixed">{t.promo.fixed}</option></select></div>
        <div><label htmlFor="discount_value" className="a-label">{t.promo.value}</label><input id="discount_value" name="discount_value" inputMode="decimal" defaultValue="0" required className="a-field" /></div>
        <div><label htmlFor="minimum_order_tnd" className="a-label">{t.promo.minCart}</label><input id="minimum_order_tnd" name="minimum_order_tnd" inputMode="decimal" defaultValue="0" className="a-field" /></div>
        <div><label htmlFor="usage_limit" className="a-label">{t.promo.limit}</label><input id="usage_limit" name="usage_limit" type="number" min={1} placeholder={t.promo.unlimited} className="a-field" /></div>
        <div><label htmlFor="starts_at" className="a-label">{t.promo.start}</label><input id="starts_at" name="starts_at" type="datetime-local" className="a-field" /></div>
        <div><label htmlFor="ends_at" className="a-label">{t.promo.end}</label><input id="ends_at" name="ends_at" type="datetime-local" className="a-field" /></div>
      </div>
      <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="free_shipping" className="mt-0.5 accent-gold" /> <span>{t.promo.freeShipping}<span className="block text-xs text-fg/40">{t.promo.freeShippingHint}</span></span></label>
      <button className="a-btn-gold w-full" disabled={pending}>{t.promo.createCode}</button>
      <ActionMessage state={state} />
    </form>
  );
}

export function CouponRowActions({ id, active, used }: { id: string; active: boolean; used: boolean }) {
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<ActionState>({});
  const { t, msg: tr } = useAdminI18n();
  return (
    <div className="flex items-center justify-end gap-2">
      <button type="button" className="a-btn px-3 text-xs" disabled={pending} onClick={() => start(async () => setMsg(await toggleCoupon(id, !active)))}>{active ? t.promo.disable : t.promo.enable}</button>
      {!used && (
        <button type="button" className="a-btn px-3 text-xs text-red-700 dark:text-red-300" disabled={pending} onClick={() => confirm(t.promo.deleteAsk) && start(async () => setMsg(await deleteCoupon(id)))}>{t.common.delete}</button>
      )}
      {msg.error && <span role="alert" className="text-xs text-red-700 dark:text-red-300">{tr(msg.error)}</span>}
    </div>
  );
}
