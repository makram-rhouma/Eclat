import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { PageHeader } from "@/components/admin/AdminShell";
import { ProductEditor } from "@/components/admin/ProductEditor";
import { EDITOR_ROLES, requireStaff } from "@/lib/auth";
import { getAdminI18n } from "@/i18n/admin";

export async function generateMetadata() {
  return { title: (await getAdminI18n()).t.products.edit };
}

export default async function EditProductPage({ params }: PageProps<"/admin/produits/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const { supabase } = await requireStaff(EDITOR_ROLES);
  const { t } = await getAdminI18n();
  const [{ data: p }, { data: categories }] = await Promise.all([
    supabase
      .from("products")
      .select("*, variants:product_variants(id, volume_ml, sku, price_tnd, compare_at_price_tnd, stock_qty, low_stock_threshold, is_default, is_active, created_at), notes:product_notes(note_type, note_name, sort_order), images:product_images(id, storage_path, alt_text, is_primary, sort_order)")
      .eq("id", id)
      .maybeSingle(),
    supabase.from("categories").select("id, name, gender, theme").order("sort_order"),
  ]);
  if (!p) notFound();
  return (
    <>
      <Link href="/admin/produits" className="mb-4 inline-flex items-center gap-1 text-sm text-fg/50 hover:text-fg"><ArrowLeft className="size-4 rtl:-scale-x-100" /> {t.nav.products}</Link>
      <PageHeader
        title={p.name}
        description={p.is_demo ? t.products.demo : undefined}
        actions={p.status === "published" && <Link href={`/parfum/${p.slug}`} target="_blank" className="a-btn"><ExternalLink className="size-4" /> {t.products.viewOnSite}</Link>}
      />
      <ProductEditor
        key={p.updated_at}
        categories={categories ?? []}
        initial={{
          ...p,
          variants: [...p.variants].sort((a, b) => a.created_at.localeCompare(b.created_at)),
          notes: [...p.notes].sort((a, b) => a.sort_order - b.sort_order),
          images: [...p.images].sort((a, b) => Number(b.is_primary) - Number(a.is_primary) || a.sort_order - b.sort_order),
        }}
      />
    </>
  );
}
