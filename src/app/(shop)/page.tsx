import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { THEME_STYLES } from "@/components/brand/BottleArt";
import { Bottle3D } from "@/components/brand/Bottle3D";
import { Reveal } from "@/components/motion/Motion";
import { SplitReveal, TiltCard } from "@/components/motion/Depth";
import { HomeHero } from "@/components/storefront/HomeHero";
import { ProductCard } from "@/components/storefront/ProductCard";
import { getCatalog, getCategories } from "@/lib/catalog";
import { getContentBlocks, getPublicSettings } from "@/lib/content";
import { toCard } from "@/lib/cards";
import { mediaUrl } from "@/lib/images";
import { defaultBottleColor } from "@/lib/bottle";
import { getI18n } from "@/i18n/server";

export default async function HomePage() {
  const [{ t, locale }, catalog, categories, heroBlocks, storyBlocks, settings] = await Promise.all([
    getI18n(),
    getCatalog(),
    getCategories(),
    getContentBlocks("hero"),
    getContentBlocks("brand_story"),
    getPublicSettings(),
  ]);
  // Les blocs éditables de l'admin sont rédigés en français : affichés tels quels en FR, textes traduits sinon.
  const fr = locale === "fr";
  const hero = fr ? heroBlocks[0] : undefined;
  const story = storyBlocks[0];
  // Sélection mise en avant par l'équipe (is_featured) — pas de faux classement des ventes.
  const featured = catalog.filter((p) => p.is_featured).slice(0, 8);
  const families = [...new Set(catalog.map((p) => p.scent_family).filter(Boolean))] as string[];

  return (
    <>
      <HomeHero
        title={hero?.title ?? t.home.heroTitle}
        text={hero?.body ?? t.home.heroText}
        ctaLabel={hero?.cta_label ?? t.home.ctaShop}
        ctaUrl={hero?.cta_url ?? "/boutique"}
      />

      {/* NOTES — bandeau défilant */}
      <div aria-hidden className="overflow-hidden border-y border-line bg-surface/50 py-5">
        <div className="marquee flex w-max gap-10 font-display text-3xl text-muted italic">
          {[...t.home.notes, ...t.home.notes].map((n, i) => (
            <span key={i} className="flex items-center gap-10">{n}<span className="size-2 rotate-45 bg-gold" /></span>
          ))}
        </div>
      </div>

      {/* COLLECTIONS — bento */}
      <section className="container-lux py-20 lg:py-28" aria-labelledby="collections-title">
        <Reveal className="mb-10 flex items-end justify-between gap-6">
          <div>
            <p className="eyebrow text-amber">{t.home.collectionsEyebrow}</p>
            <SplitReveal id="collections-title" text={t.home.collectionsTitle} className="mt-3 font-display text-4xl sm:text-6xl" />
          </div>
          <Link href="/boutique" className="btn-ghost hidden shrink-0 whitespace-nowrap sm:inline-flex">{t.home.seeAll}</Link>
        </Reveal>
        <ul className="grid auto-rows-[15rem] grid-cols-2 gap-3 sm:auto-rows-[18rem] sm:gap-5 lg:grid-cols-4">
          {categories.map((c, i) => {
            const th = THEME_STYLES[c.theme];
            const big = i === 0;
            // le dernier élargi comble la grille quand le nombre de petites cartes est impair
            const wide = !big && i === categories.length - 1 && (categories.length - 1) % 2 === 1;
            return (
              <Reveal as="li" key={c.id} delay={i * 0.08} className={big ? "col-span-2 row-span-2" : wide ? "col-span-2" : ""}>
                <TiltCard className="h-full">
                  <Link
                    href={`/collections/${c.slug}`}
                    className="group relative block h-full overflow-hidden rounded-3xl shadow-[0_30px_60px_-30px_rgba(0,0,0,0.6)]"
                    style={{ background: `radial-gradient(ellipse at 70% 20%, ${th.bg}, ${th.bg2} 75%)` }}
                  >
                    {c.image_path ? (
                      <Image src={mediaUrl(c.image_path)} alt="" fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover transition-transform duration-700 ease-(--ease-lux) group-hover:scale-105" />
                    ) : (
                      <div className={`@container absolute inset-y-0 end-0 grid place-items-center ${wide ? "w-1/2" : "w-3/4"}`}>
                        <Bottle3D color={defaultBottleColor(c.theme)} spin={false} label={big} className={big ? "text-[4.2cqw]" : "text-[3.8cqw]"} />
                      </div>
                    )}
                    <div className={`absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5 sm:p-7 ${th.text === "light" ? "text-ivory" : "text-obsidian"}`}>
                      <h3 className={`font-display leading-none ${big ? "text-5xl sm:text-7xl" : "text-3xl sm:text-4xl"}`}>{t.collections[c.slug] ?? c.name}</h3>
                      <span className="grid size-11 shrink-0 place-items-center rounded-full border border-current/30 backdrop-blur transition-all duration-300 group-hover:rotate-45 group-hover:bg-current/15" aria-hidden>
                        <ArrowUpRight className="size-5 rtl:-scale-x-100" />
                      </span>
                    </div>
                  </Link>
                </TiltCard>
              </Reveal>
            );
          })}
        </ul>
      </section>

      {/* SÉLECTION */}
      {featured.length > 0 && (
        <section className="relative py-20 lg:py-28" aria-labelledby="selection-title">
          <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,color-mix(in_oklab,var(--color-gold)_10%,transparent),transparent_60%)]" />
          <div className="container-lux">
            <Reveal className="mb-10 text-center">
              <p className="eyebrow text-amber">{t.home.selectionEyebrow}</p>
              <SplitReveal id="selection-title" text={t.home.selectionTitle} className="mt-3 font-display text-4xl sm:text-6xl" />
            </Reveal>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
              {featured.map((p, i) => (
                <Reveal as="li" key={p.id} delay={(i % 4) * 0.07}>
                  <ProductCard product={toCard(p)} />
                </Reveal>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* LA MAISON — toujours sombre */}
      <section className="relative isolate overflow-hidden bg-obsidian text-ivory">
        <div aria-hidden className="animate-drift absolute top-1/2 start-1/4 -z-10 size-[50vmax] -translate-y-1/2 rounded-full bg-[radial-gradient(circle,color-mix(in_oklab,var(--color-gold)_30%,transparent),transparent_60%)] blur-2xl" />
        <div className="container-lux grid items-center gap-12 py-20 md:grid-cols-2 lg:py-28">
          <Reveal className="@container mx-auto grid aspect-square w-full max-w-md place-items-center">
            <Bottle3D color="obsidian" className="text-[5cqw]" />
          </Reveal>
          <Reveal delay={0.1}>
            <p className="eyebrow text-gold">{t.home.storyEyebrow}</p>
            <h2 className="mt-4 font-display text-5xl sm:text-6xl">
              <span className="text-gradient italic">{fr && story?.title ? story.title : t.home.storyTitle}</span>
            </h2>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-ivory/70">{fr && story?.body ? story.body : t.home.storyText}</p>
            {story?.cta_url && (
              <Link href={story.cta_url} className="btn-ghost mt-8 text-gold-soft">{fr && story.cta_label ? story.cta_label : t.nav.about}</Link>
            )}
          </Reveal>
        </div>
      </section>

      {/* FAMILLES */}
      {families.length > 0 && (
        <section className="container-lux py-20 lg:py-24" aria-labelledby="familles-title">
          <Reveal className="text-center">
            <p className="eyebrow text-amber">{t.home.familiesEyebrow}</p>
            <SplitReveal id="familles-title" text={t.home.familiesTitle} className="mt-3 font-display text-4xl sm:text-5xl" />
          </Reveal>
          <ul className="mt-10 flex flex-wrap justify-center gap-3">
            {families.map((f, i) => (
              <Reveal as="li" key={f} delay={i * 0.05}>
                <Link href={`/boutique?famille=${encodeURIComponent(f)}`} className="glass inline-flex min-h-12 items-center rounded-full px-6 font-display text-xl transition-all duration-300 hover:-translate-y-1 hover:border-gold hover:text-amber">
                  {f}
                </Link>
              </Reveal>
            ))}
          </ul>
        </section>
      )}

      {/* BÉNÉFICES — publiés uniquement s'ils sont confirmés dans l'admin */}
      {settings.benefits.enabled && settings.benefits.items.length > 0 && (
        <section className="border-t border-line">
          <ul className="container-lux grid grid-cols-2 gap-6 py-10 text-center lg:grid-cols-4">
            {settings.benefits.items.map((b) => (
              <li key={b} className="font-display text-lg">{b}</li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
