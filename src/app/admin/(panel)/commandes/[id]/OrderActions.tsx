"use client";

import { useActionState, useState } from "react";
import { changeOrderStatus } from "@/features/admin/order-actions";
import type { ActionState } from "@/features/admin/helpers";
import { ActionMessage } from "@/components/admin/ui";
import { RESTOCKING_STATUSES, type OrderStatus } from "@/lib/orders";
import { fmt } from "@/i18n/config";
import { useAdminI18n } from "@/i18n/admin/client";

const DESTRUCTIVE: OrderStatus[] = ["cancelled", "failed_delivery", "returned"];

export function OrderActions({ orderId, transitions }: { orderId: string; transitions: OrderStatus[] }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(changeOrderStatus, {});
  const [confirming, setConfirming] = useState<OrderStatus | null>(null);
  const { t } = useAdminI18n();

  if (transitions.length === 0) return <p className="mt-3 text-sm text-fg/50">{t.order.closed}</p>;

  return (
    <form action={action} className="mt-3 space-y-3" onSubmit={() => setConfirming(null)}>
      <input type="hidden" name="order_id" value={orderId} />
      <label htmlFor="note" className="a-label">{t.order.internalNote}</label>
      <input id="note" name="note" maxLength={500} className="a-field" placeholder={t.order.notePh} />
      <div className="flex flex-wrap gap-2">
        {transitions.map((s) =>
          DESTRUCTIVE.includes(s) ? (
            <button key={s} type="button" disabled={pending} onClick={() => setConfirming(s)} className="a-btn border-red-400/30 text-red-700 dark:text-red-200 hover:bg-red-500/10">
              {t.actions[s]}
            </button>
          ) : (
            <button key={s} name="status" value={s} disabled={pending} className={s === transitions[0] ? "a-btn-gold" : "a-btn"}>
              {t.actions[s]}
            </button>
          ),
        )}
      </div>
      {confirming && (
        <div role="alertdialog" aria-labelledby="confirm-title" className="rounded-md border border-red-400/30 bg-red-500/10 p-4">
          <p id="confirm-title" className="text-sm">
            {fmt(t.order.confirmAsk, { action: t.actions[confirming]! })}{RESTOCKING_STATUSES.includes(confirming) && t.order.restock}{t.order.irreversible}
          </p>
          <div className="mt-3 flex gap-2">
            <button name="status" value={confirming} disabled={pending} className="a-btn border-red-400/40 bg-red-500/20">{t.common.confirm}</button>
            <button type="button" className="a-btn" onClick={() => setConfirming(null)}>{t.common.back}</button>
          </div>
        </div>
      )}
      <ActionMessage state={state} />
    </form>
  );
}
