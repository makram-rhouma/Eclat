import type { Metadata, Viewport } from "next";
import { Amiri, Cormorant_Garamond, IBM_Plex_Sans_Arabic, Manrope } from "next/font/google";
import { publicEnv } from "@/lib/env";
import { LOCALE_META } from "@/i18n/config";
import { getI18n, getPrefs } from "@/i18n/server";
import { I18nProvider } from "@/i18n/client";
import "./globals.css";

const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"], variable: "--font-cormorant", display: "swap" });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });
// Glyphes arabes (Derja / arabe) : utilisés en repli automatique par les piles de polices.
const amiri = Amiri({ subsets: ["arabic"], weight: ["400", "700"], variable: "--font-amiri", display: "swap" });
const plexArabic = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "500", "600", "700"], variable: "--font-plex-ar", display: "swap" });

export async function generateMetadata(): Promise<Metadata> {
  const { t, locale } = await getI18n();
  return {
    metadataBase: new URL(publicEnv.siteUrl),
    title: { default: t.meta.title, template: "%s · ÉCLAT PARFUMS" },
    description: t.meta.description,
    openGraph: { type: "website", locale: LOCALE_META[locale].intl.replace("-", "_"), siteName: "ÉCLAT PARFUMS", images: ["/brand/eclat-logo.svg"] },
  };
}

export const viewport: Viewport = { themeColor: "#0B0A09" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [{ locale, theme, accent }, { t }] = await Promise.all([getPrefs(), getI18n()]);
  const meta = LOCALE_META[locale];
  return (
    <html lang={meta.htmlLang} dir={meta.dir} data-theme={theme} data-accent={accent} className={`${cormorant.variable} ${manrope.variable} ${amiri.variable} ${plexArabic.variable}`}>
      <body>
        <I18nProvider locale={locale} t={t}>
          {children}
        </I18nProvider>
      </body>
    </html>
  );
}
