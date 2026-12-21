import { PageHeader } from "@/components/admin/AdminShell";
import { CategoryForm } from "@/app/admin/(panel)/categories/CategoryForm";
import { EDITOR_ROLES, requireStaff } from "@/lib/auth";
import { getAdminI18n } from "@/i18n/admin";

export async function generateMetadata() {
  return { title: (await getAdminI18n()).t.nav.categories };
}

export default async function CategoriesPage() {
  const { supabase } = await requireStaff(EDITOR_ROLES);
  const { t } = await getAdminI18n();
  const { data } = await supabase.from("categories").select("id, name, slug, description, theme, sort_order, is_active, image_path").order("sort_order");
  return (
    <>
      <PageHeader title={t.cats.title} description={t.cats.description} />
      <div className="grid gap-4 lg:grid-cols-2">
        {(data ?? []).map((c) => <CategoryForm key={c.id} category={c} />)}
        <CategoryForm />
      </div>
    </>
  );
}
