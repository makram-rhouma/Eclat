import Link from "next/link";
import { SlidersHorizontal } from "lucide-react";
import { ProductCard } from "@/components/storefront/ProductCard";
import { Reveal } from "@/components/motion/Motion";
import { THEME_STYLES } from "@/components/brand/BottleArt";
import { Bottle3D } from "@/components/brand/Bottle3D";
import { defaultBottleColor } from "@/lib/bottle";
import { filterCatalog, getCatalog, getNotesIndex, type CatalogFilters } from "@/lib/catalog";
import { toCard } from "@/lib/cards";
import { getI18n } from "@/i18n/server";
import { fmt } from "@/i18n/config";

const PAGE_SIZE = 24;
type SearchParams = Record<string, string | string[] | undefined>;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.trim() || undefined;
const num = (v: string | undefined) => (v && /^\d+(\.\d+)?$/.test(v) ? Number(v) : undefined);

export function parseFilters(sp: SearchParams, collection?: string): CatalogFilters & { page: number } {
  const tri = one(sp.tri);
  return {
    q: one(sp.q)?.slice(0, 80),
    collection: collection ?? one(sp.collection),
    family: one(sp.famille),
    min: num(one(sp.min)),
    max: num(one(sp.max)),
    dispo: one(sp.dispo) === "1",
    volume: num(one(sp.volume)),
    tri: tri === "prix-asc" || tri === "prix-desc" ? tri : "nouveautes",
    page: Math.max(1, Math.min(50, num(one(sp.page)) ?? 1)),
  };
}

export async function CatalogView({ searchParams, collection, basePath }: { searchParams: SearchParams; collection?: string; basePath: string }) {
  const f = parseFilters(searchParams, collection);
  const [catalog, notes, { t }] = await Promise.all([getCatalog(), getNotesIndex(), getI18n()]);
  const scope = collection ? catalog.filter((p) => p.category?.slug === collection) : catalog;
  const results = filterCatalog(catalog, f, notes);
  const visible = results.slice(0, f.page * PAGE_SIZE);
  const families = [...new Set(scope.map((p) => p.scent_family).filter(Boolean))].sort() as string[];
  const volumes = [...new Set(scope.flatMap((p) => p.variants.map((v) => v.volume_ml)).filter((v): v is number => !!v))].sort((a, b) => a - b);
  const query = (extra: Record<string, string | number | undefined>) => {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(searchParams)) if (typeof v === "string" && v) params.set(k, v);
    for (const [k, v] of Object.entries(extra)) {
      if (v === undefined) params.delete(k);
      else params.set(k, String(v));
    }
    const s = params.toString();
    return s ? `${basePath}?${s}` : basePath;
  };
  const activeFilters = [f.q, f.family, f.min, f.max, f.dispo || undefined, f.volume].filter((v) => v !== undefined).length;

  return (
    <div className="container-lux pb-24">
      {/* Filtres : formulaire GET → conservés dans l'URL, fonctionne sans JavaScript. */}
      <details className="group mb-8 rounded-3xl border border-line bg-surface" open={activeFilters > 0 || undefined}>
        <summary className="flex min-h-14 cursor-pointer list-none items-center gap-2 px-5 text-sm font-semibold">
          <SlidersHorizontal className="size-4" /> {t.catalog.filterSort}
          {activeFilters > 0 && <span className="rounded-full bg-gold px-2 text-xs text-obsidian">{activeFilters}</span>}
        </summary>
        <form method="get" action={basePath} className="grid gap-4 border-t border-line p-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr_auto] lg:items-end">
          <div>
            <label htmlFor="f-q" className="label">{t.catalog.search}</label>
            <input id="f-q" name="q" type="search" defaultValue={f.q} placeholder={t.catalog.searchPh} className="field" />
          </div>
          <div>
            <label htmlFor="f-famille" className="label">{t.catalog.family}</label>
            <select id="f-famille" name="famille" defaultValue={f.family ?? ""} className="field">
              <option value="">{t.catalog.all}</option>
              {families.map((fam) => <option key={fam}>{fam}</option>)}
            </select>
          </div>
          <fieldset className="grid grid-cols-2 gap-2">
            <legend className="label">{t.catalog.price}</legend>
            <input name="min" inputMode="decimal" aria-label={t.catalog.priceMin} defaultValue={f.min} placeholder={t.catalog.min} className="field" />
            <input name="max" inputMode="decimal" aria-label={t.catalog.priceMax} defaultValue={f.max} placeholder={t.catalog.max} className="field" />
          </fieldset>
          {volumes.length > 1 ? (
            <div>
              <label htmlFor="f-volume" className="label">{t.catalog.volume}</label>
              <select id="f-volume" name="volume" defaultValue={f.volume ?? ""} className="field">
                <option value="">{t.catalog.allVolumes}</option>
                {volumes.map((v) => <option key={v} value={v}>{v} ml</option>)}
              </select>
            </div>
          ) : <div className="hidden lg:block" />}
          <div>
            <label htmlFor="f-tri" className="label">{t.catalog.sortBy}</label>
            <select id="f-tri" name="tri" defaultValue={f.tri} className="field">
              <option value="nouveautes">{t.catalog.sortNew}</option>
              <option value="prix-asc">{t.catalog.sortAsc}</option>
              <option value="prix-desc">{t.catalog.sortDesc}</option>
            </select>
          </div>
          <div className="flex flex-wrap items-center gap-3 sm:col-span-2 lg:col-span-1">
            <label className="flex min-h-11 items-center gap-2 text-sm">
              <input type="checkbox" name="dispo" value="1" defaultChecked={f.dispo} className="size-4 accent-gold" /> {t.catalog.inStock}
            </label>
            <button className="btn-dark">{t.catalog.apply}</button>
            {activeFilters > 0 && <Link href={basePath} className="text-sm underline underline-offset-4">{t.catalog.reset}</Link>}
          </div>
        </form>
      </details>

      <p className="mb-6 text-sm text-muted" role="status">
        {fmt(t.catalog.count, { n: results.length })}{f.q ? fmt(t.catalog.forQuery, { q: f.q }) : ""}
      </p>

      {visible.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-line px-6 py-20 text-center">
          <p className="font-display text-3xl">{t.catalog.empty}</p>
          <p className="mt-2 text-muted">{t.catalog.emptyText}</p>
          <Link href={basePath} className="btn-dark mt-6">{t.catalog.seeAll}</Link>
        </div>
      ) : (
        <ul className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 xl:grid-cols-4">
          {visible.map((p, i) => (
            <Reveal as="li" key={p.id} delay={(i % 4) * 0.06}>
              <ProductCard product={toCard(p)} priority={i < 4} />
            </Reveal>
          ))}
        </ul>
      )}
      {results.length > visible.length && (
        <div className="mt-14 text-center">
          <Link href={query({ page: f.page + 1 })} scroll={false} className="btn-ghost">
            {fmt(t.catalog.more, { n: results.length - visible.length })}
          </Link>
        </div>
      )}
    </div>
  );
}

export function CollectionHero({ title, text, eyebrow, theme = "obsidian" }: { title: string; text?: string | null; eyebrow: string; theme?: "obsidian" | "amber" | "ivory" | "rose" }) {
  const th = THEME_STYLES[theme];
  return (
    <section className="container-lux mb-10 pt-6">
      <div className="relative isolate overflow-hidden rounded-[2rem] px-6 py-14 sm:px-12 lg:py-20" style={{ background: `radial-gradient(ellipse at 85% 10%, ${th.bg}, ${th.bg2} 80%)`, color: th.text === "light" ? "var(--color-ivory)" : "var(--color-obsidian)" }}>
        <div aria-hidden className="animate-drift absolute -top-1/2 end-[-10%] -z-10 size-[40rem] rounded-full bg-[radial-gradient(circle,color-mix(in_oklab,var(--color-gold)_35%,transparent),transparent_60%)]" />
        <div aria-hidden className="@container absolute inset-y-0 end-4 hidden w-56 place-items-center sm:grid lg:end-16 lg:w-72">
          <Bottle3D color={defaultBottleColor(theme)} spin={false} className="text-[5.5cqw]" />
        </div>
        <Reveal className="relative max-w-xl">
          <p className="eyebrow opacity-80">{eyebrow}</p>
          <h1 className="mt-3 font-display text-5xl sm:text-6xl lg:text-7xl">{title}</h1>
          {text && <p className="mt-4 opacity-75" dir="auto">{text}</p>}
        </Reveal>
      </div>
    </section>
  );
}
