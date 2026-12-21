import type { Metadata } from "next";
import { CatalogView, CollectionHero } from "@/components/storefront/CatalogView";
import { getI18n } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.catalog.shopTitle, description: t.catalog.shopMetaDesc, alternates: { canonical: "/boutique" } };
}

export default async function BoutiquePage({ searchParams }: PageProps<"/boutique">) {
  const { t } = await getI18n();
  return (
    <>
      <CollectionHero eyebrow={t.catalog.shopEyebrow} title={t.catalog.shopTitle} text={t.catalog.shopText} />
      <CatalogView searchParams={await searchParams} basePath="/boutique" />
    </>
  );
}
