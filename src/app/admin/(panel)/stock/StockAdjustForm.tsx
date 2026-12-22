"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { adjustStock } from "@/features/admin/catalog-actions";
import { useFormAction } from "@/components/admin/useFormAction";
import { ActionMessage } from "@/components/admin/ui";
import { fmt } from "@/i18n/config";
import { useAdminI18n } from "@/i18n/admin/client";

const TYPES = ["in", "out", "return", "correction"] as const;

export function StockAdjustForm({ variantId, sku }: { variantId: string; sku: string }) {
  const [qty, setQty] = useState("1");
  const [state, onSubmit, pending] = useFormAction(adjustStock, (f) => { f.reset(); setQty("1"); });
  const { t } = useAdminI18n();
  const step = (d: number) => setQty((q) => String((Number(q) || 0) + d));
  return (
    <form onSubmit={onSubmit} className="space-y-2 border-t border-fg/8 pt-3" aria-label={fmt(t.stock.adjustLabel, { sku })}>
      <input type="hidden" name="variant_id" value={variantId} />
      <fieldset className="grid grid-cols-4 gap-1 rounded-full bg-fg/5 p-1" aria-label={t.stock.moveType}>
        {TYPES.map((k) => (
          <label key={k} className="cursor-pointer">
            <input type="radio" name="type" value={k} defaultChecked={k === "in"} className="peer sr-only" />
            <span className="block truncate rounded-full px-2 py-1 text-center text-xs text-fg/60 transition-colors peer-checked:bg-amber peer-checked:text-bg peer-focus-visible:ring-2 peer-focus-visible:ring-amber">{t.stock.opt[k]}</span>
          </label>
        ))}
      </fieldset>
      <div className="flex gap-2">
        <div className="flex shrink-0 items-center rounded-md border border-fg/10">
          <button type="button" onClick={() => step(-1)} aria-label="−1" className="grid size-9 place-items-center text-fg/60 hover:text-fg"><Minus className="size-3.5" /></button>
          <input name="delta" type="number" required value={qty} onChange={(e) => setQty(e.target.value)} aria-label={t.common.quantity} className="w-12 bg-transparent text-center text-sm tabular-nums outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none" />
          <button type="button" onClick={() => step(1)} aria-label="+1" className="grid size-9 place-items-center text-fg/60 hover:text-fg"><Plus className="size-3.5" /></button>
        </div>
        <input name="reason" required minLength={3} maxLength={200} aria-label={t.common.reason} placeholder={t.stock.reasonPh} className="a-field min-w-0 flex-1" />
        <button className="a-btn-gold shrink-0" disabled={pending}>{t.stock.apply}</button>
      </div>
      <ActionMessage state={state} />
    </form>
  );
}
