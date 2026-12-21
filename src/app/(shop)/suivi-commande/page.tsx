import type { Metadata } from "next";
import { TrackingForm } from "@/app/(shop)/suivi-commande/TrackingForm";
import { getI18n } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.tracking.meta, description: t.tracking.metaDesc };
}

export default async function TrackingPage() {
  const { t } = await getI18n();
  return (
    <div className="container-lux max-w-3xl py-16 lg:py-24">
      <p className="eyebrow text-amber">{t.tracking.eyebrow}</p>
      <h1 className="mt-3 font-display text-5xl sm:text-6xl">{t.tracking.title}</h1>
      <p className="mt-3 text-muted">{t.tracking.text}</p>
      <TrackingForm />
    </div>
  );
}
