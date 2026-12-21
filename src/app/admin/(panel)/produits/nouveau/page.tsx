import { PageHeader } from "@/components/admin/AdminShell";
import { ProductEditor } from "@/components/admin/ProductEditor";
import { EDITOR_ROLES, requireStaff } from "@/lib/auth";
import { getAdminI18n } from "@/i18n/admin";

export async function generateMetadata() {
  return { title: (await getAdminI18n()).t.products.new };
}

export default async function NewProductPage() {
  const { supabase } = await requireStaff(EDITOR_ROLES);
  const { t } = await getAdminI18n();
  const { data: categories } = await supabase.from("categories").select("id, name, gender, theme").order("sort_order");
  return (
    <>
      <PageHeader title={t.products.new} description={t.products.newHint} />
      <ProductEditor categories={categories ?? []} />
    </>
  );
}
