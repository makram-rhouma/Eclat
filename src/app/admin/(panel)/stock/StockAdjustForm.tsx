"use client";

import { adjustStock } from "@/features/admin/catalog-actions";
import { useFormAction } from "@/components/admin/useFormAction";
import { ActionMessage } from "@/components/admin/ui";
import { fmt } from "@/i18n/config";
import { useAdminI18n } from "@/i18n/admin/client";

export function StockAdjustForm({ variantId, sku }: { variantId: string; sku: string }) {
  const [state, onSubmit, pending] = useFormAction(adjustStock, (f) => f.reset());
  const { t } = useAdminI18n();
  return (
    <form onSubmit={onSubmit} className="flex flex-wrap items-center gap-2" aria-label={fmt(t.stock.adjustLabel, { sku })}>
      <input type="hidden" name="variant_id" value={variantId} />
      <select name="type" aria-label={t.stock.moveType} className="a-field w-32" defaultValue="in">
        <option value="in">{t.stock.opt.in}</option>
        <option value="out">{t.stock.opt.out}</option>
        <option value="return">{t.stock.opt.return}</option>
        <option value="correction">{t.stock.opt.correction}</option>
      </select>
      <input name="delta" type="number" required aria-label={t.common.quantity} placeholder={t.common.qty} className="a-field w-20" />
      <input name="reason" required minLength={3} maxLength={200} aria-label={t.common.reason} placeholder={t.stock.reasonPh} className="a-field w-48" />
      <button className="a-btn" disabled={pending}>OK</button>
      <ActionMessage state={state} />
    </form>
  );
}
