"use client";

import { useState, useTransition } from "react";
import { saveShippingZones } from "@/features/admin/catalog-actions";
import type { ActionState } from "@/features/admin/helpers";
import { ActionMessage } from "@/components/admin/ui";
import { useAdminI18n } from "@/i18n/admin/client";

type Zone = { id: string; governorate: string; fee_tnd: number | string; free_from_tnd: number | string | null; eta_text: string | null; is_active: boolean };

export function ShippingEditor({ zones: initial }: { zones: Zone[] }) {
  const [zones, setZones] = useState(initial);
  const [bulk, setBulk] = useState({ fee: "", free: "", eta: "" });
  const [state, setState] = useState<ActionState>({});
  const [pending, start] = useTransition();
  const { t } = useAdminI18n();
  const patch = (id: string, p: Partial<Zone>) => setZones((zs) => zs.map((z) => (z.id === id ? { ...z, ...p } : z)));

  return (
    <div className="space-y-4">
      <div className="a-card flex flex-wrap items-end gap-3 p-4">
        <p className="w-full text-xs text-fg/50">{t.ship.bulk}</p>
        <div><label htmlFor="b-fee" className="a-label">{t.ship.fee}</label><input id="b-fee" inputMode="decimal" value={bulk.fee} onChange={(e) => setBulk({ ...bulk, fee: e.target.value })} className="a-field w-28" /></div>
        <div><label htmlFor="b-free" className="a-label">{t.ship.freeFrom}</label><input id="b-free" inputMode="decimal" value={bulk.free} onChange={(e) => setBulk({ ...bulk, free: e.target.value })} className="a-field w-28" /></div>
        <div><label htmlFor="b-eta" className="a-label">{t.ship.eta}</label><input id="b-eta" value={bulk.eta} onChange={(e) => setBulk({ ...bulk, eta: e.target.value })} className="a-field w-48" /></div>
        <button type="button" className="a-btn" onClick={() => setZones((zs) => zs.map((z) => ({ ...z, fee_tnd: bulk.fee || z.fee_tnd, free_from_tnd: bulk.free || z.free_from_tnd, eta_text: bulk.eta || z.eta_text })))}>{t.ship.apply}</button>
        <button type="button" className="a-btn" onClick={() => setZones((zs) => zs.map((z) => ({ ...z, is_active: true })))}>{t.ship.enableAll}</button>
      </div>
      <div className="a-card overflow-x-auto">
        <table className="a-table min-w-[720px]">
          <thead><tr><th>{t.common.governorate}</th><th>{t.ship.feeCol}</th><th>{t.ship.freeCol}</th><th>{t.ship.etaCol}</th><th>{t.common.active}</th></tr></thead>
          <tbody>
            {zones.map((z) => (
              <tr key={z.id} className={z.is_active ? "" : "opacity-60"}>
                <td>{z.governorate}</td>
                <td><input aria-label={`${t.ship.feeCol} · ${z.governorate}`} inputMode="decimal" value={z.fee_tnd} onChange={(e) => patch(z.id, { fee_tnd: e.target.value.replace(",", ".") })} className="a-field w-28" /></td>
                <td><input aria-label={`${t.ship.freeCol} · ${z.governorate}`} inputMode="decimal" value={z.free_from_tnd ?? ""} onChange={(e) => patch(z.id, { free_from_tnd: e.target.value.replace(",", ".") })} className="a-field w-28" /></td>
                <td><input aria-label={`${t.ship.etaCol} · ${z.governorate}`} value={z.eta_text ?? ""} maxLength={80} onChange={(e) => patch(z.id, { eta_text: e.target.value })} className="a-field" /></td>
                <td><input type="checkbox" aria-label={`${t.common.active} · ${z.governorate}`} checked={z.is_active} onChange={(e) => patch(z.id, { is_active: e.target.checked })} className="size-4 accent-gold" /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center gap-3">
        <button type="button" className="a-btn-gold" disabled={pending} onClick={() => start(async () => setState(await saveShippingZones(zones.map((z) => ({ id: z.id, fee_tnd: z.fee_tnd || 0, free_from_tnd: z.free_from_tnd || null, eta_text: z.eta_text ?? "", is_active: z.is_active })))))}>
          {pending ? t.common.saving : t.ship.saveRates}
        </button>
        <ActionMessage state={state} />
      </div>
    </div>
  );
}
