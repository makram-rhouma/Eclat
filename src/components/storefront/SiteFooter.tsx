import Link from "next/link";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { NewsletterForm } from "@/components/storefront/NewsletterForm";
import type { StoreSettings } from "@/lib/content";
import type { Dict } from "@/i18n/dictionaries/fr";

const SOCIALS: { key: "instagram" | "facebook" | "tiktok"; label: string }[] = [
  { key: "instagram", label: "Instagram" },
  { key: "facebook", label: "Facebook" },
  { key: "tiktok", label: "TikTok" },
];

export function SiteFooter({ store, t }: { store: StoreSettings; t: Dict }) {
  const contact = [store.phone && { label: store.phone, href: `tel:${store.phone.replace(/\s/g, "")}` }, store.email && { label: store.email, href: `mailto:${store.email}` }].filter(Boolean) as { label: string; href: string }[];
  const socials = SOCIALS.filter((s) => store[s.key]?.startsWith("https://"));
  const link = "transition-colors hover:text-gold-soft";
  return (
    <footer className="relative isolate overflow-hidden bg-obsidian pb-[calc(5.5rem+env(safe-area-inset-bottom))] text-ivory/75 lg:pb-0">
      <div aria-hidden className="absolute -top-40 start-1/2 -z-10 h-80 w-[80vw] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse,color-mix(in_oklab,var(--color-gold)_22%,transparent),transparent_65%)] blur-2xl rtl:translate-x-1/2" />
      <div className="container-lux grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1.4fr]">
        <div>
          <BrandLogo variant="monogram" className="h-20 w-auto" />
          <p className="mt-4 max-w-xs font-display text-2xl text-gold-soft italic">{t.common.tagline}</p>
        </div>
        <nav aria-label={t.footer.shop}>
          <p className="eyebrow mb-4 text-gold">{t.footer.shop}</p>
          <ul className="space-y-2.5 text-sm">
            <li><Link className={link} href="/boutique">{t.nav.allPerfumes}</Link></li>
            {["femme", "homme", "mixte", "coffrets"].map((s) => (
              <li key={s}><Link className={link} href={`/collections/${s}`}>{t.collections[s]}</Link></li>
            ))}
          </ul>
        </nav>
        <nav aria-label={t.footer.info}>
          <p className="eyebrow mb-4 text-gold">{t.footer.info}</p>
          <ul className="space-y-2.5 text-sm">
            <li><Link className={link} href="/a-propos">{t.nav.about}</Link></li>
            <li><Link className={link} href="/contact">{t.nav.contact}</Link></li>
            <li><Link className={link} href="/faq">{t.nav.faq}</Link></li>
            <li><Link className={link} href="/livraison-retours">{t.nav.shipping}</Link></li>
            <li><Link className={link} href="/suivi-commande">{t.nav.tracking}</Link></li>
            <li><Link className={link} href="/conditions-generales">{t.nav.terms}</Link></li>
            <li><Link className={link} href="/confidentialite">{t.nav.privacy}</Link></li>
          </ul>
        </nav>
        <div>
          <p className="eyebrow mb-4 text-gold">{t.footer.stay}</p>
          <NewsletterForm />
          {(contact.length > 0 || store.address) && (
            <address className="mt-6 space-y-1 text-sm not-italic">
              {contact.map((c) => <a key={c.href} href={c.href} dir="ltr" className={`block ${link}`}>{c.label}</a>)}
              {store.address && <p>{store.address}</p>}
            </address>
          )}
          {socials.length > 0 && (
            <ul className="mt-4 flex gap-4 text-sm">
              {socials.map((s) => <li key={s.key}><a href={store[s.key]} target="_blank" rel="noopener noreferrer" className={link}>{s.label}</a></li>)}
            </ul>
          )}
        </div>
      </div>
      <div className="border-t border-white/8">
        <p className="container-lux py-5 text-xs text-ivory/50">© {new Date().getFullYear()} ÉCLAT PARFUMS — {t.footer.legal}</p>
      </div>
    </footer>
  );
}
