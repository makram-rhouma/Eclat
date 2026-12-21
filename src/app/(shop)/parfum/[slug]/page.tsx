import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Star } from "lucide-react";
import { ProductGallery } from "@/components/storefront/ProductGallery";
import { AddToCart } from "@/components/storefront/AddToCart";
import { ProductCard } from "@/components/storefront/ProductCard";
import { Reveal } from "@/components/motion/Motion";
import { defaultVariant, getApprovedReviews, getCatalog, getProductBySlug, primaryImage } from "@/lib/catalog";
import { getPublicSettings, whatsappLink } from "@/lib/content";
import { toCard } from "@/lib/cards";
import { publicEnv } from "@/lib/env";
import { mediaUrl, placeholderTheme } from "@/lib/images";
import { getI18n } from "@/i18n/server";
import { fmt } from "@/i18n/config";

export const revalidate = 60;

export async function generateMetadata({ params }: PageProps<"/parfum/[slug]">): Promise<Metadata> {
  const [p, { t }] = await Promise.all([getProductBySlug((await params).slug), getI18n()]);
  if (!p) return { title: t.product.notFound };
  const img = primaryImage(p);
  return {
    title: p.seo_title || p.name,
    description: p.seo_description || p.short_description || undefined,
    alternates: { canonical: `/parfum/${p.slug}` },
    openGraph: img && !placeholderTheme(img.storage_path) ? { images: [mediaUrl(img.storage_path)] } : undefined,
  };
}

export default async function ProductPage({ params }: PageProps<"/parfum/[slug]">) {
  const { slug } = await params;
  const p = await getProductBySlug(slug);
  if (!p || p.variants.length === 0) notFound();

  const [catalog, reviews, { store }, { t, locale }] = await Promise.all([getCatalog(), getApprovedReviews(p.id), getPublicSettings(), getI18n()]);
  const variants = [...p.variants].sort((a, b) => (a.volume_ml ?? 0) - (b.volume_ml ?? 0));
  const def = defaultVariant(p)!;
  const images = [...p.images].sort((a, b) => Number(b.is_primary) - Number(a.is_primary) || a.sort_order - b.sort_order);
  const similar = catalog.filter((x) => x.id !== p.id && (x.category?.slug === p.category?.slug || x.scent_family === p.scent_family)).slice(0, 4);
  const notes = (["top", "heart", "base"] as const).map((t) => ({ t, names: p.notes.filter((n) => n.note_type === t).sort((a, b) => a.sort_order - b.sort_order).map((n) => n.note_name) })).filter((g) => g.names.length);
  const wa = whatsappLink(store.whatsapp, fmt(t.product.whatsappMsg, { name: p.name, url: `${publicEnv.siteUrl}/parfum/${p.slug}` }));
  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : null;

  // Données structurées : uniquement des données réelles du catalogue (pas d'avis inventés).
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.short_description ?? undefined,
    sku: def.sku,
    image: images.filter((i) => !placeholderTheme(i.storage_path)).map((i) => mediaUrl(i.storage_path)),
    offers: variants.map((v) => ({
      "@type": "Offer",
      sku: v.sku,
      price: v.price_tnd.toFixed(3),
      priceCurrency: "TND",
      availability: v.stock_qty > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `${publicEnv.siteUrl}/parfum/${p.slug}`,
    })),
    ...(avg && { aggregateRating: { "@type": "AggregateRating", ratingValue: avg.toFixed(1), reviewCount: reviews.length } }),
  };
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: t.nav.shop, item: `${publicEnv.siteUrl}/boutique` },
      ...(p.category ? [{ "@type": "ListItem", position: 2, name: p.category.name, item: `${publicEnv.siteUrl}/collections/${p.category.slug}` }] : []),
      { "@type": "ListItem", position: p.category ? 3 : 2, name: p.name },
    ],
  };

  return (
    <div className="pb-24 sm:pb-0">
      <nav aria-label={t.product.breadcrumb} className="container-lux py-5 text-xs text-muted">
        <ol className="flex flex-wrap items-center gap-1">
          <li><Link href="/boutique" className="hover:text-fg">{t.nav.shop}</Link></li>
          {p.category && <><ChevronRight className="size-3 rtl:-scale-x-100" /><li><Link href={`/collections/${p.category.slug}`} className="hover:text-fg">{t.collections[p.category.slug] ?? p.category.name}</Link></li></>}
          <ChevronRight className="size-3 rtl:-scale-x-100" /><li aria-current="page" className="text-fg">{p.name}</li>
        </ol>
      </nav>

      <div className="container-lux grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <ProductGallery images={images} name={p.name} theme={p.theme} />

        <div className="lg:py-6">
          <p className="eyebrow text-amber">{[p.gender && t.product.gender[p.gender], p.scent_family].filter(Boolean).join(" · ") || "ÉCLAT PARFUMS"}</p>
          <h1 className="mt-3 font-display text-5xl leading-none sm:text-7xl">{p.name}</h1>
          {p.short_description && <p className="mt-4 text-lg text-muted" lang="fr" dir="auto">{p.short_description}</p>}
          <p className="glass mt-4 inline-block rounded-full px-4 py-1.5 text-xs font-medium tracking-wide">{p.product_type === "original_creation" ? t.product.typeOriginal : t.product.typeInspired}</p>

          <div className="mt-8">
            <AddToCart product={{ name: p.name, slug: p.slug, theme: p.theme, imagePath: primaryImage(p)?.storage_path ?? null }} variants={variants} initialVariantId={def.id} whatsappHref={wa} />
          </div>

          {notes.length > 0 && (
            <section className="mt-12 border-t border-line pt-8" aria-labelledby="notes-title">
              <h2 id="notes-title" className="font-display text-2xl">{t.product.notesTitle}</h2>
              <dl className="mt-5 grid gap-5 sm:grid-cols-3">
                {notes.map((g) => (
                  <div key={g.t} className="glass rounded-2xl p-4">
                    <dt className="eyebrow text-muted">{t.product.notes[g.t]}</dt>
                    <dd className="mt-2 font-display text-xl">{g.names.join(", ")}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {(p.description || p.inspiration_profile) && (
            <section className="mt-10 border-t border-line pt-8" aria-labelledby="desc-title">
              <h2 id="desc-title" className="font-display text-2xl">{t.product.description}</h2>
              {locale !== "fr" && <p className="mt-2 text-xs text-muted">{t.product.contentFrench}</p>}
              {p.description && <p className="mt-4 leading-relaxed whitespace-pre-line text-fg/80" lang="fr" dir="ltr">{p.description}</p>}
              {p.inspiration_profile && <p className="mt-4 text-sm text-muted" lang="fr" dir="ltr">{p.inspiration_profile}</p>}
            </section>
          )}
          <p className="mt-8 text-xs leading-relaxed text-muted">
            {p.product_type === "inspired_profile" ? t.product.inspiredNotice : t.product.originalNotice}
          </p>
        </div>
      </div>

      {reviews.length > 0 && (
        <section className="container-lux mt-20" aria-labelledby="avis-title">
          <h2 id="avis-title" className="font-display text-3xl">{t.product.reviews}</h2>
          <ul className="mt-6 grid gap-4 md:grid-cols-2">
            {reviews.map((r) => (
              <li key={r.id} className="glass rounded-3xl p-5">
                <p className="flex gap-0.5 text-gold" aria-label={fmt(t.product.rating, { n: r.rating })}>{Array.from({ length: 5 }, (_, i) => <Star key={i} className={`size-4 ${i < r.rating ? "fill-current" : "opacity-30"}`} />)}</p>
                {r.body && <p className="mt-3 text-sm">{r.body}</p>}
                <p className="mt-3 text-xs text-muted">{r.display_name}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {similar.length > 0 && (
        <section className="container-lux py-20" aria-labelledby="similaires-title">
          <Reveal><h2 id="similaires-title" className="mb-8 font-display text-4xl">{t.product.similar}</h2></Reveal>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
            {similar.map((s, i) => <Reveal as="li" key={s.id} delay={i * 0.06}><ProductCard product={toCard(s)} /></Reveal>)}
          </ul>
        </section>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([jsonLd, breadcrumb]).replace(/</g, "\\u003c") }} />
    </div>
  );
}
