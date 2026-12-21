import { SiteHeader } from "@/components/storefront/SiteHeader";
import { SiteFooter } from "@/components/storefront/SiteFooter";
import { CartDrawer } from "@/components/storefront/CartDrawer";
import { CartProvider } from "@/features/cart/CartProvider";
import { MotionProvider } from "@/components/motion/Motion";
import { getPublicSettings } from "@/lib/content";
import { publicEnv } from "@/lib/env";
import { getI18n } from "@/i18n/server";

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const [{ store, announcement }, { t }] = await Promise.all([getPublicSettings(), getI18n()]);
  const orgJsonLd = { "@context": "https://schema.org", "@type": "Organization", name: store.name, url: publicEnv.siteUrl, logo: `${publicEnv.siteUrl}/brand/eclat-logo.svg` };
  return (
    <MotionProvider>
      <CartProvider>
        <a href="#contenu" className="sr-only z-[60] rounded-md bg-gold px-4 py-2 text-obsidian focus:not-sr-only focus:fixed focus:top-2 focus:start-2">
          {t.common.skip}
        </a>
        {announcement.enabled && announcement.text && (
          <div className="bg-gold px-4 py-2 text-center text-xs font-semibold tracking-wide text-obsidian">{announcement.text}</div>
        )}
        <SiteHeader />
        <CartDrawer />
        <main id="contenu" className="min-h-[60vh] overflow-x-clip">
          {children}
        </main>
        <SiteFooter store={store} t={t} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd).replace(/</g, "\\u003c") }} />
      </CartProvider>
    </MotionProvider>
  );
}
