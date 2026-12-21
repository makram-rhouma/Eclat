import { PageHeader } from "@/components/admin/AdminShell";
import { AnnouncementForm, BenefitsForm, InviteForm, RoleSelect, StoreForm } from "@/app/admin/(panel)/parametres/SettingsForms";
import { STORE_ADMIN_ROLES, requireStaff } from "@/lib/auth";
import type { StoreSettings, Announcement, Benefits } from "@/lib/content";
import { getAdminI18n } from "@/i18n/admin";

export async function generateMetadata() {
  return { title: (await getAdminI18n()).t.nav.settings };
}

export default async function SettingsPage() {
  const { supabase, role, userId } = await requireStaff(STORE_ADMIN_ROLES);
  const { t, dt } = await getAdminI18n();
  const [{ data: settings }, { data: profiles }, { data: audit }] = await Promise.all([
    supabase.from("site_settings").select("key, value_json"),
    supabase.from("profiles").select("id, first_name, last_name, role, created_at").order("created_at"),
    supabase.from("audit_logs").select("id, action, entity_type, entity_id, created_at").order("created_at", { ascending: false }).limit(25),
  ]);
  const get = <T,>(k: string) => (settings?.find((s) => s.key === k)?.value_json ?? {}) as T;

  return (
    <>
      <PageHeader title={t.nav.settings} description={t.settings.description} />
      <div className="grid gap-6 xl:grid-cols-2">
        <StoreForm store={get<StoreSettings>("store")} />
        <div className="space-y-6">
          <AnnouncementForm value={get<Announcement>("announcement")} />
          <BenefitsForm value={get<Benefits>("benefits")} />
        </div>
      </div>

      <section className="a-card mt-6 overflow-x-auto p-5">
        <h2 className="text-sm font-semibold">{t.settings.team}</h2>
        <p className="mt-1 text-xs text-fg/45">{t.settings.teamHint}</p>
        <table className="a-table mt-3 min-w-[520px]">
          <thead><tr><th>{t.settings.user}</th><th>{t.settings.created}</th><th>{t.settings.role}</th></tr></thead>
          <tbody>
            {(profiles ?? []).map((p) => (
              <tr key={p.id}>
                <td>{[p.first_name, p.last_name].filter(Boolean).join(" ") || <span className="text-fg/40">{p.id.slice(0, 8)}…</span>}{p.id === userId && <span className="ms-2 text-xs text-amber">{t.common.you}</span>}</td>
                <td className="text-fg/50">{dt(p.created_at)}</td>
                <td>{role === "owner" && p.id !== userId ? <RoleSelect userId={p.id} role={p.role} /> : t.roles[p.role]}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {role === "owner" && <InviteForm />}
      </section>

      <section className="a-card mt-6 overflow-x-auto p-5">
        <h2 className="text-sm font-semibold">{t.settings.audit}</h2>
        <table className="a-table mt-3 min-w-[520px]">
          <thead><tr><th>{t.common.date}</th><th>{t.settings.action}</th><th>{t.settings.element}</th></tr></thead>
          <tbody>{(audit ?? []).map((a) => <tr key={a.id}><td className="text-fg/50">{dt(a.created_at)}</td><td>{a.action}</td><td className="text-fg/60">{a.entity_type} · {a.entity_id?.slice(0, 8)}</td></tr>)}</tbody>
        </table>
      </section>
    </>
  );
}
