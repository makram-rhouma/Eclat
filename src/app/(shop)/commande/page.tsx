import type { Metadata } from "next";
import { getI18n } from "@/i18n/server";
import { CheckoutForm } from "@/app/(shop)/commande/CheckoutForm";
import { getActiveGovernorates } from "@/lib/shipping";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.checkout.meta, robots: { index: false } };
}

export default async function CheckoutPage() {
  return <CheckoutForm governorates={await getActiveGovernorates()} />;
}
