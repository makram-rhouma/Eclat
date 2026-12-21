/* eslint-disable @next/next/no-img-element -- aperçu des fichiers de marque locaux */
import { PageHeader } from "@/components/admin/AdminShell";
import { ThemeEditor } from "@/app/admin/(panel)/theme/ThemeEditor";
import { EDITOR_ROLES, requireStaff } from "@/lib/auth";
import { getAdminI18n } from "@/i18n/admin";

export async function generateMetadata() {
  return { title: (await getAdminI18n()).t.nav.theme };
}

const TOKENS = [
  ["Obsidian", "#0B0A09"], ["Charcoal", "#171513"], ["Champagne Gold", "#D4AF37"], ["Gold soft", "#E8CF9A"],
  ["Warm Ivory", "#F7F4EF"], ["Sand Beige", "#E8D8C5"], ["Amber", "#9B5E2E"], ["Muted", "#746E67"],
];

export default async function ThemePage() {
  const { supabase } = await requireStaff(EDITOR_ROLES);
  const { t } = await getAdminI18n();
  const { data } = await supabase.from("categories").select("id, name, slug, theme").order("sort_order");
  return (
    <>
      <PageHeader title={t.nav.theme} description={t.theme.description} />
      <ThemeEditor categories={data ?? []} />
      <div className="mt-8 grid gap-5 lg:grid-cols-2">
        <section className="a-card p-5">
          <h2 className="text-sm font-semibold">{t.theme.palette}</h2>
          <p className="mt-1 text-xs text-fg/45">{t.theme.paletteHint}</p>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {TOKENS.map(([n, hex]) => <li key={n} className="text-xs"><span className="block h-12 rounded border border-fg/10" style={{ background: hex }} /><span className="mt-1 block">{n}</span><span dir="ltr" className="text-fg/40">{hex}</span></li>)}
          </ul>
        </section>
        <section className="a-card p-5">
          <h2 className="text-sm font-semibold">{t.theme.logo}</h2>
          <p className="mt-1 text-xs text-fg/45">{t.theme.logoHint}</p>
          <div className="mt-4 flex flex-wrap items-center gap-6">
            <div className="rounded bg-obsidian p-3"><img src="/brand/eclat-wordmark.svg" alt={t.theme.onDark} className="h-10 w-auto" /></div>
            <div className="rounded bg-ivory p-3"><img src="/brand/eclat-wordmark.svg" alt={t.theme.onLight} className="h-10 w-auto" /></div>
            <img src="/icon.png" alt="Favicon" className="size-12 rounded" />
          </div>
        </section>
      </div>
    </>
  );
}
