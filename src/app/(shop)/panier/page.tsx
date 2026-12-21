import type { Metadata } from "next";
import { getI18n } from "@/i18n/server";
import { CartView } from "@/app/(shop)/panier/CartView";
import { getActiveGovernorates } from "@/lib/shipping";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.cart.page, robots: { index: false } };
}

export default async function CartPage() {
  return <CartView governorates={await getActiveGovernorates()} />;
}
