import Link from "next/link";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/admin/AdminShell";
import { EmptyState } from "@/components/admin/ui";
import { Pagination } from "@/components/admin/Pagination";
import { ProductImage } from "@/components/brand/ProductImage";
import { ProductRowActions } from "@/app/admin/(panel)/produits/ProductRowActions";
import { EDITOR_ROLES, requireStaff } from "@/lib/auth";
import { formatTnd } from "@/lib/money";
import { placeholderTheme } from "@/lib/images";
import { getAdminI18n } from "@/i18n/admin";
import { fmt } from "@/i18n/config";

export async function generateMetadata() {
  return { title: (await getAdminI18n()).t.nav.products };
}
const PAGE = 20;
const STATUS = ["draft", "published", "archived"] as const;
const STATUS_TONE = { draft: "bg-fg/10 text-fg/70", published: "bg-emerald-400/15 text-emerald-700 dark:text-emerald-300", archived: "bg-fg/5 text-fg/40" } as const;

export default async function ProductsPage({ searchParams }: PageProps<"/admin/produits">) {
  const { supabase } = await requireStaff(EDITOR_ROLES);
  const sp = await searchParams;
  const { t } = await getAdminI18n();
  const str = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string).trim() : "");
  const f = { q: str("q").toLowerCase(), statut: str("statut"), categorie: str("categorie"), stock: str("stock"), tri: str("tri") || "recent", page: Math.max(1, Number(str("page")) || 1) };

  const [{ data, error }, { data: categories }] = await Promise.all([
    supabase.from("products").select("id, name, slug, status, theme, is_featured, created_at, updated_at, category_id, category:categories(name), variants:product_variants(price_tnd, stock_qty, low_stock_threshold, is_active), images:product_images(storage_path, is_primary)").order("updated_at", { ascending: false }),
    supabase.from("categories").select("id, name").order("sort_order"),
  ]);
  // shortcut: filtrage/pagination en mémoire (catalogue < quelques centaines de références) ; passer en SQL au-delà.
  let rows = (data ?? []).map((p) => {
    const active = p.variants.filter((v) => v.is_active);
    const stock = active.reduce((s, v) => s + v.stock_qty, 0);
    return { ...p, stock, low: active.some((v) => v.stock_qty <= v.low_stock_threshold), minPrice: active.length ? Math.min(...active.map((v) => v.price_tnd)) : null, primary: p.images.find((i) => i.is_primary) };
  });
  if (f.q) rows = rows.filter((p) => p.name.toLowerCase().includes(f.q) || p.slug.includes(f.q));
  if (f.statut) rows = rows.filter((p) => p.status === f.statut);
  if (f.categorie) rows = rows.filter((p) => p.category_id === f.categorie);
  if (f.stock === "rupture") rows = rows.filter((p) => p.stock <= 0);
  if (f.stock === "faible") rows = rows.filter((p) => p.low);
  if (f.tri === "nom") rows.sort((a, b) => a.name.localeCompare(b.name, "fr"));
  if (f.tri === "stock") rows.sort((a, b) => a.stock - b.stock);
  const total = rows.length;
  const pageRows = rows.slice((f.page - 1) * PAGE, f.page * PAGE);
  const qs = (page: number) => `/admin/produits?${new URLSearchParams({ ...Object.fromEntries(Object.entries(f).filter(([, v]) => v)), page: String(page) } as Record<string, string>)}`;

  return (
    <>
      <PageHeader title={t.nav.products} description={fmt(t.products.count, { n: total })} actions={<Link href="/admin/produits/nouveau" className="a-btn-gold"><Plus className="size-4" /> {t.products.new}</Link>} />
      <form className="a-card mb-4 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr_auto] lg:items-end">
        <div><label htmlFor="q" className="a-label">{t.products.search}</label><input id="q" name="q" defaultValue={f.q} className="a-field" /></div>
        <div><label htmlFor="statut" className="a-label">{t.common.status}</label><select id="statut" name="statut" defaultValue={f.statut} className="a-field"><option value="">{t.common.all}</option>{STATUS.map((k) => <option key={k} value={k}>{t.products.statusOpt[k]}</option>)}</select></div>
        <div><label htmlFor="categorie" className="a-label">{t.common.category}</label><select id="categorie" name="categorie" defaultValue={f.categorie} className="a-field"><option value="">{t.common.allF}</option>{categories?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
        <div><label htmlFor="stock" className="a-label">{t.common.stock}</label><select id="stock" name="stock" defaultValue={f.stock} className="a-field"><option value="">{t.common.all}</option><option value="faible">{t.products.low}</option><option value="rupture">{t.products.out}</option></select></div>
        <div><label htmlFor="tri" className="a-label">{t.products.sort}</label><select id="tri" name="tri" defaultValue={f.tri} className="a-field"><option value="recent">{t.products.sortRecent}</option><option value="nom">{t.products.sortName}</option><option value="stock">{t.products.sortStock}</option></select></div>
        <div className="flex gap-2"><button className="a-btn-gold">{t.common.filter}</button><Link href="/admin/produits" className="a-btn">{t.common.clear}</Link></div>
      </form>

      {error ? <p role="alert" className="a-card p-5 text-sm text-red-700 dark:text-red-300">{t.common.loadError}</p> : pageRows.length === 0 ? (
        <EmptyState title={t.products.empty} text={t.products.emptyText} action={{ href: "/admin/produits/nouveau", label: t.products.new }} />
      ) : (
        <div className="a-card overflow-x-auto">
          <table className="a-table min-w-[820px]">
            <thead><tr><th>{t.common.product}</th><th>{t.common.category}</th><th>{t.common.status}</th><th className="text-end">{t.products.priceFrom}</th><th className="text-end">{t.common.stock}</th><th className="sticky end-0 bg-surface text-end">{t.products.actions}</th></tr></thead>
            <tbody>
              {pageRows.map((p) => (
                <tr key={p.id} className="hover:bg-fg/3">
                  <td>
                    <Link href={`/admin/produits/${p.id}`} className="flex items-center gap-3 hover:text-amber">
                      <span className="relative h-12 w-10 shrink-0 overflow-hidden rounded bg-fg/5"><ProductImage path={p.primary?.storage_path} alt="" theme={p.theme} sizes="40px" /></span>
                      <span>
                        <span className="block font-medium">{p.name}</span>
                        <span className="block text-xs text-fg/40">/{p.slug}{p.is_featured && t.products.featured}{p.primary && placeholderTheme(p.primary.storage_path) && t.products.temp}</span>
                      </span>
                    </Link>
                  </td>
                  <td className="text-fg/60">{p.category?.name ?? "—"}</td>
                  <td><span className={`rounded-full px-2.5 py-0.5 text-xs ${STATUS_TONE[p.status]}`}>{t.products.statusOpt[p.status]}</span></td>
                  <td className="text-end">{p.minPrice !== null ? formatTnd(p.minPrice) : "—"}</td>
                  <td className={`text-end ${p.stock <= 0 ? "text-red-700 dark:text-red-300" : p.low ? "text-amber-700 dark:text-amber-300" : ""}`}>{p.stock}</td>
                  <td className="sticky end-0 bg-surface"><ProductRowActions id={p.id} name={p.name} slug={p.slug} published={p.status === "published"} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination page={f.page} totalPages={Math.ceil(total / PAGE)} href={qs} />
    </>
  );
}
