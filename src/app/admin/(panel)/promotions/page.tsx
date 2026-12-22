import { PageHeader } from "@/components/admin/AdminShell";
import { CouponCreateForm, CouponRowActions } from "@/app/admin/(panel)/promotions/CouponForms";
import { EDITOR_ROLES, requireStaff } from "@/lib/auth";
import { formatTnd } from "@/lib/money";
import { getAdminI18n } from "@/i18n/admin";
import { LOCALE_META } from "@/i18n/config";

export async function generateMetadata() {
  return { title: (await getAdminI18n()).t.nav.promotions };
}

const isExpired = (endsAt: string | null) => !!endsAt && new Date(endsAt).getTime() < Date.now();

export default async function PromotionsPage() {
  const { supabase } = await requireStaff(EDITOR_ROLES);
  const { t, locale } = await getAdminI18n();
  const fmtDate = (d: string | null) => (d ? new Date(d).toLocaleDateString(LOCALE_META[locale].intl) : "—");
  const { data: coupons } = await supabase.from("coupons").select("*").order("created_at", { ascending: false });
  return (
    <>
      <PageHeader title={t.nav.promotions} description={t.promo.description} />
      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="a-card overflow-x-auto">
          <table className="a-table min-w-[720px]">
            <thead><tr><th>{t.promo.code}</th><th>{t.promo.discount}</th><th>{t.promo.minimum}</th><th>{t.promo.validity}</th><th className="text-end">{t.promo.uses}</th><th>{t.promo.state}</th><th /></tr></thead>
            <tbody>
              {(coupons ?? []).map((c) => {
                const expired = isExpired(c.ends_at);
                return (
                  <tr key={c.id}>
                    <td className="font-mono">{c.code}</td>
                    <td dir="ltr" className="text-start">{c.discount_value > 0 && (c.discount_type === "percent" ? `${c.discount_value} %` : formatTnd(c.discount_value))}{c.discount_value > 0 && c.free_shipping && " + "}{c.free_shipping && t.promo.freeShippingShort}</td>
                    <td>{c.minimum_order_tnd > 0 ? formatTnd(c.minimum_order_tnd) : "—"}</td>
                    <td className="text-fg/60">{fmtDate(c.starts_at)} → {fmtDate(c.ends_at)}</td>
                    <td className="text-end">{c.used_count}{c.usage_limit ? ` / ${c.usage_limit}` : ""}</td>
                    <td>{expired ? <span className="text-fg/40">{t.promo.expired}</span> : c.is_active ? <span className="text-emerald-700 dark:text-emerald-300">{t.promo.activeM}</span> : <span className="text-fg/40">{t.promo.inactive}</span>}</td>
                    <td><CouponRowActions id={c.id} active={c.is_active} used={c.used_count > 0} /></td>
                  </tr>
                );
              })}
              {!coupons?.length && <tr><td colSpan={7} className="py-10 text-center text-fg/45">{t.promo.empty}</td></tr>}
            </tbody>
          </table>
        </div>
        <CouponCreateForm />
      </div>
    </>
  );
}
