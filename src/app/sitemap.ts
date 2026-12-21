import type { MetadataRoute } from "next";
import { getCatalog, getCategories } from "@/lib/catalog";
import { publicEnv } from "@/lib/env";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = publicEnv.siteUrl;
  const [products, categories] = await Promise.all([getCatalog(), getCategories()]);
  const pages = ["", "/boutique", "/a-propos", "/contact", "/faq", "/livraison-retours", "/conditions-generales", "/confidentialite", "/suivi-commande"];
  return [
    ...pages.map((p) => ({ url: `${base}${p}` })),
    ...categories.map((c) => ({ url: `${base}/collections/${c.slug}` })),
    ...products.map((p) => ({ url: `${base}/parfum/${p.slug}`, lastModified: p.created_at })),
  ];
}
