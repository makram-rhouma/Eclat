import { PageHeader } from "@/components/admin/AdminShell";
import { ShippingEditor } from "@/app/admin/(panel)/livraison/ShippingEditor";
import { EDITOR_ROLES, requireStaff } from "@/lib/auth";
import { getAdminI18n } from "@/i18n/admin";

export async function generateMetadata() {
  return { title: (await getAdminI18n()).t.nav.shipping };
}

export default async function ShippingPage() {
  const { supabase } = await requireStaff(EDITOR_ROLES);
  const { t } = await getAdminI18n();
  const { data } = await supabase.from("shipping_zones").select("id, governorate, fee_tnd, free_from_tnd, eta_text, is_active").is("delegation", null).order("governorate");
  return (
    <>
      <PageHeader title={t.nav.shipping} description={t.ship.description} />
      <ShippingEditor zones={data ?? []} />
    </>
  );
}
