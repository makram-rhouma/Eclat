import { PageHeader } from "@/components/admin/AdminShell";
import { ContentBlockForm } from "@/app/admin/(panel)/contenu/ContentBlockForm";
import { EDITOR_ROLES, requireStaff } from "@/lib/auth";
import { getAdminI18n } from "@/i18n/admin";
import { fmt } from "@/i18n/config";

export async function generateMetadata() {
  return { title: (await getAdminI18n()).t.nav.content };
}

const PAGES = ["page:a-propos", "page:contact", "page:livraison-retours", "page:conditions-generales", "page:confidentialite"];

export default async function ContentPage() {
  const { supabase } = await requireStaff(EDITOR_ROLES);
  const { t } = await getAdminI18n();
  const { data } = await supabase.from("content_blocks").select("*").order("sort_order");
  const blocks = data ?? [];
  const first = (key: string) => blocks.find((b) => b.block_key === key);
  const faq = blocks.filter((b) => b.block_key === "faq");

  return (
    <>
      <PageHeader title={t.nav.content} description={t.content.description} />
      <div className="grid gap-5 xl:grid-cols-2">
        <ContentBlockForm title={t.content.hero} blockKey="hero" block={first("hero")} withCta withImage />
        <ContentBlockForm title={t.content.story} blockKey="brand_story" block={first("brand_story")} withCta />
      </div>

      <h2 className="mt-10 mb-4 font-display text-2xl">{t.content.infoPages}</h2>
      <div className="grid gap-5 xl:grid-cols-2">
        {PAGES.map((k) => <ContentBlockForm key={k} title={t.content.pages[k]!} blockKey={k} block={first(k)} />)}
      </div>

      <h2 className="mt-10 mb-4 font-display text-2xl">{t.content.faq}</h2>
      <div className="grid gap-5 xl:grid-cols-2">
        {faq.map((b) => <ContentBlockForm key={b.id} title={fmt(t.content.question, { n: b.sort_order })} blockKey="faq" block={b} deletable />)}
        <ContentBlockForm title={t.content.newQuestion} blockKey="faq" />
      </div>
    </>
  );
}
