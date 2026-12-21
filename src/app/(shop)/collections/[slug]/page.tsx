import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CatalogView, CollectionHero } from "@/components/storefront/CatalogView";
import { getCategories } from "@/lib/catalog";
import { getI18n } from "@/i18n/server";
import { fmt } from "@/i18n/config";

export async function generateMetadata({ params }: PageProps<"/collections/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const [cats, { t, locale }] = await Promise.all([getCategories(), getI18n()]);
  const cat = cats.find((c) => c.slug === slug);
  if (!cat) return {};
  const name = t.collections[cat.slug] ?? cat.name;
  return { title: fmt(t.catalog.collectionMeta, { name }), description: (locale === "fr" && cat.description) || undefined, alternates: { canonical: `/collections/${slug}` } };
}

export default async function CollectionPage({ params, searchParams }: PageProps<"/collections/[slug]">) {
  const { slug } = await params;
  const [cats, { t, locale }] = await Promise.all([getCategories(), getI18n()]);
  const cat = cats.find((c) => c.slug === slug);
  if (!cat) notFound();
  return (
    <>
      <CollectionHero eyebrow={t.catalog.collectionEyebrow} title={t.collections[cat.slug] ?? cat.name} text={locale === "fr" ? cat.description : null} theme={cat.theme} />
      <CatalogView searchParams={await searchParams} collection={cat.slug} basePath={`/collections/${cat.slug}`} />
    </>
  );
}
