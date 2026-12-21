"use client";

import { useState, useTransition } from "react";
import { inviteTeamMember, saveAnnouncement, saveBenefits, saveStoreSettings, setUserRole } from "@/features/admin/content-actions";
import type { ActionState } from "@/features/admin/helpers";
import { useFormAction } from "@/components/admin/useFormAction";
import { ActionMessage, FormSection } from "@/components/admin/ui";
import { ROLE_LABEL, type AppRole } from "@/lib/orders";
import { fmt } from "@/i18n/config";
import { useAdminI18n } from "@/i18n/admin/client";
import type { Announcement, Benefits, StoreSettings } from "@/lib/content";

const FIELDS: { k: keyof StoreSettings; placeholder?: string; ltr?: boolean }[] = [
  { k: "name" }, { k: "tagline" }, { k: "phone", ltr: true }, { k: "whatsapp", placeholder: "216XXXXXXXX", ltr: true }, { k: "email", ltr: true },
  { k: "address" }, { k: "hours" }, { k: "instagram", ltr: true }, { k: "facebook", ltr: true }, { k: "tiktok", ltr: true },
];

export function StoreForm({ store }: { store: Partial<StoreSettings> }) {
  const [state, onSubmit, pending] = useFormAction(saveStoreSettings);
  const { t } = useAdminI18n();
  return (
    <form onSubmit={onSubmit}>
      <FormSection title={t.settings.store} description={t.settings.storeHint}>
        <div className="grid gap-3 sm:grid-cols-2">
          {FIELDS.map((f) => (
            <div key={f.k}><label htmlFor={`s-${f.k}`} className="a-label">{t.settings.fields[f.k]}</label><input id={`s-${f.k}`} name={f.k} dir={f.ltr ? "ltr" : undefined} defaultValue={store[f.k] ?? ""} placeholder={f.placeholder} className="a-field" /></div>
          ))}
        </div>
        <div className="flex items-center gap-3"><button className="a-btn-gold" disabled={pending}>{t.common.save}</button><ActionMessage state={state} /></div>
      </FormSection>
    </form>
  );
}

export function AnnouncementForm({ value }: { value: Partial<Announcement> }) {
  const [state, onSubmit, pending] = useFormAction(saveAnnouncement);
  const { t } = useAdminI18n();
  return (
    <form onSubmit={onSubmit}>
      <FormSection title={t.settings.announcement} description={t.settings.announcementHint}>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="enabled" defaultChecked={value.enabled} className="accent-gold" /> {t.settings.showBanner}</label>
        <div><label htmlFor="ann" className="a-label">{t.common.text}</label><input id="ann" name="text" maxLength={160} defaultValue={value.text ?? ""} className="a-field" /></div>
        <div className="flex items-center gap-3"><button className="a-btn-gold" disabled={pending}>{t.common.save}</button><ActionMessage state={state} /></div>
      </FormSection>
    </form>
  );
}

export function BenefitsForm({ value }: { value: Partial<Benefits> }) {
  const [state, onSubmit, pending] = useFormAction(saveBenefits);
  const { t } = useAdminI18n();
  return (
    <form onSubmit={onSubmit}>
      <FormSection title={t.settings.benefits} description={t.settings.benefitsHint}>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="enabled" defaultChecked={value.enabled} className="accent-gold" /> {t.settings.showHome}</label>
        <textarea name="items" rows={4} aria-label={t.settings.benefits} defaultValue={(value.items ?? []).join("\n")} placeholder={"Livraison partout en Tunisie\nPaiement à la livraison"} className="a-field py-2" />
        <div className="flex items-center gap-3"><button className="a-btn-gold" disabled={pending}>{t.common.save}</button><ActionMessage state={state} /></div>
      </FormSection>
    </form>
  );
}

export function RoleSelect({ userId, role }: { userId: string; role: AppRole }) {
  const [value, setValue] = useState(role);
  const [msg, setMsg] = useState<ActionState>({});
  const [pending, start] = useTransition();
  const { t } = useAdminI18n();
  return (
    <div className="flex items-center gap-2">
      <select aria-label={t.settings.role} value={value} disabled={pending} className="a-field w-44" onChange={(e) => {
        const next = e.target.value as AppRole;
        if (!confirm(fmt(t.settings.roleAsk, { role: t.roles[next]! }))) return;
        start(async () => { const res = await setUserRole(userId, next); setMsg(res); if (res.ok) setValue(next); });
      }}>
        {(Object.keys(ROLE_LABEL) as AppRole[]).map((r) => <option key={r} value={r}>{t.roles[r]}</option>)}
      </select>
      <ActionMessage state={msg} />
    </div>
  );
}

export function InviteForm() {
  const [state, onSubmit, pending] = useFormAction(inviteTeamMember, (f) => f.reset());
  const { t } = useAdminI18n();
  return (
    <form onSubmit={onSubmit} className="mt-5 flex flex-wrap items-end gap-3 border-t border-fg/8 pt-5">
      <div className="min-w-60 flex-1"><label htmlFor="invite" className="a-label">{t.settings.invite}</label><input id="invite" name="email" type="email" required className="a-field" /></div>
      <button className="a-btn-gold" disabled={pending}>{t.settings.sendInvite}</button>
      <ActionMessage state={state} />
    </form>
  );
}
