import Link from "next/link";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { getI18n } from "@/i18n/server";

export default async function NotFound() {
  const { t } = await getI18n();
  return (
    <main className="grid min-h-svh place-items-center bg-obsidian px-6 text-center text-ivory">
      <div>
        <BrandLogo variant="monogram" className="mx-auto h-24 w-auto" />
        <h1 className="mt-8 font-display text-5xl">{t.notFound.title}</h1>
        <p className="mt-3 text-ivory/70">{t.notFound.text}</p>
        <Link href="/" className="btn-gold mt-8">{t.common.backHome}</Link>
      </div>
    </main>
  );
}
