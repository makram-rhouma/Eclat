"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Home, LogIn, Menu, PackageSearch, Search, ShoppingBag, Store, X } from "lucide-react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { useCart } from "@/features/cart/CartProvider";
import { PrefsButton, PrefsPanel } from "@/components/storefront/PrefsSwitcher";
import { useI18n } from "@/i18n/client";
import { LOCALE_META, fmt } from "@/i18n/config";

export function SiteHeader() {
  const { t, locale } = useI18n();
  const NAV = [
    { href: "/", label: t.nav.home },
    { href: "/boutique", label: t.nav.shop },
    ...["femme", "homme", "mixte", "coffrets"].map((s) => ({ href: `/collections/${s}`, label: t.collections[s]! })),
    { href: "/a-propos", label: t.nav.about },
  ];
  const pathname = usePathname();
  const router = useRouter();
  const { count, setDrawerOpen, ready } = useCart();
  const [compact, setCompact] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Ferme les panneaux à chaque navigation.
  // eslint-disable-next-line react-hooks/set-state-in-effect -- réaction à un changement de route
  useEffect(() => { setMenuOpen(false); setSearchOpen(false); }, [pathname]);
  useEffect(() => { if (searchOpen) searchRef.current?.focus(); }, [searchOpen]);
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [menuOpen]);

  const rtl = LOCALE_META[locale].dir === "rtl";
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className={`sticky top-0 z-40 transition-[padding] duration-500 ease-(--ease-lux) ${compact ? "pt-2" : "pt-3 lg:pt-4"}`}>
      <div className={`mx-auto flex w-[calc(100%-1.5rem)] max-w-[1440px] items-center gap-3 rounded-full px-3 shadow-[0_20px_50px_-25px_rgba(0,0,0,0.6)] transition-all duration-500 ease-(--ease-lux) sm:px-5 ${compact ? "glass py-1" : "glass py-1.5 lg:py-2"}`}>
        <Link href="/" className="shrink-0 ps-2 lg:ps-0" aria-label={t.header.homeLabel}>
          <BrandLogo className={`w-auto transition-[height] duration-300 ${compact ? "h-8" : "h-9 lg:h-10"}`} />
        </Link>
        <nav aria-label={t.header.mainNav} className="mx-auto hidden lg:block">
          <ul className="flex items-center gap-1 text-[0.85rem]">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} aria-current={isActive(n.href) ? "page" : undefined} className={`relative block rounded-full px-4 py-2 transition-colors duration-300 ${isActive(n.href) ? "text-fg" : "text-muted hover:text-fg"}`}>
                  {isActive(n.href) && <motion.span layoutId="nav-pill" className="absolute inset-0 -z-10 rounded-full bg-gold/15 ring-1 ring-gold/40" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ms-auto flex items-center gap-0.5 lg:ms-0">
          <PrefsButton />
          <button type="button" className="grid size-11 place-items-center rounded-full transition-colors hover:text-amber [&>svg]:transition-transform [&>svg]:duration-300 [&>svg]:ease-(--ease-lux) hover:[&>svg]:-translate-y-0.5 hover:[&>svg]:scale-110" aria-label={t.header.search} aria-expanded={searchOpen} onClick={() => setSearchOpen((v) => !v)}>
            <Search className="size-5" />
          </button>
          <Link href="/suivi-commande" className="hidden size-11 place-items-center rounded-full transition-colors hover:text-amber sm:grid [&>svg]:transition-transform [&>svg]:duration-300 [&>svg]:ease-(--ease-lux) hover:[&>svg]:-translate-y-0.5 hover:[&>svg]:scale-110" aria-label={t.nav.tracking} title={t.nav.tracking}>
            <PackageSearch className="size-5" />
          </Link>
          <button type="button" className="group/cart relative hidden size-11 place-items-center rounded-full bg-fg text-bg lg:grid transition-transform hover:scale-105" aria-label={fmt(t.header.cart, { n: count })} onClick={() => setDrawerOpen(true)}>
            {/* le sac "sursaute" à chaque ajout */}
            <motion.span key={count} className="grid transition-transform duration-300 group-hover/cart:-translate-y-0.5 group-hover/cart:scale-110" initial={count ? { rotate: 0, y: 0 } : false} animate={{ rotate: [0, -14, 10, -6, 0], y: [0, -4, 0] }} transition={{ duration: 0.6 }}>
              <ShoppingBag className="size-5" />
            </motion.span>
            <AnimatePresence>
              {ready && count > 0 && (
                <motion.span key={count} initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.4, opacity: 0 }} transition={{ duration: 0.25 }} className="absolute -top-0.5 -end-0.5 grid min-w-5 place-items-center rounded-full bg-gold px-1 text-[0.68rem] font-bold text-obsidian">
                  {count}
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </div>

      {/* Barre d'onglets mobile : le menu et le panier quittent l'en-tête pour rester sous le pouce. */}
      <nav aria-label={t.tabs.label} className="fixed inset-x-0 bottom-0 z-40 lg:hidden">
        <ul className="relative mx-auto grid max-w-md grid-cols-5 items-end rounded-t-[1.75rem] border-t border-line bg-surface/95 px-2 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] text-[0.68rem] shadow-[0_-12px_40px_-20px_rgba(0,0,0,0.5)] backdrop-blur-xl">
          {[
            { href: "/", label: t.nav.home, icon: Home },
            { href: "/boutique", label: t.nav.shop, icon: Store },
          ].map((n) => <TabLink key={n.href} {...n} active={isActive(n.href)} />)}
          <li className="flex justify-center">
            <button type="button" onClick={() => setDrawerOpen(true)} aria-label={fmt(t.header.cart, { n: count })} className="relative -mt-9 grid size-16 place-items-center rounded-full bg-gold text-obsidian shadow-[0_12px_30px_-8px_var(--color-gold)] ring-[6px] ring-bg transition-transform active:scale-95">
              <motion.span key={count} className="grid" initial={false} animate={count ? { rotate: [0, -14, 10, -6, 0], y: [0, -4, 0] } : {}} transition={{ duration: 0.6 }}>
                <ShoppingBag className="size-6" />
              </motion.span>
              {ready && count > 0 && <span className="absolute top-0 end-0 grid min-w-5 place-items-center rounded-full bg-fg px-1 text-[0.68rem] font-bold text-bg">{count}</span>}
            </button>
          </li>
          <TabLink href="/suivi-commande" label={t.tabs.tracking} icon={PackageSearch} active={isActive("/suivi-commande")} />
          <li>
            <button type="button" onClick={() => setMenuOpen(true)} aria-expanded={menuOpen} className="flex w-full flex-col items-center gap-1 py-1.5 text-muted transition-colors hover:text-fg">
              <Menu className="size-5" />
              {t.tabs.menu}
            </button>
          </li>
        </ul>
      </nav>

      <AnimatePresence>
        {searchOpen && (
          <motion.form
            role="search"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="glass mx-auto mt-2 w-[calc(100%-1.5rem)] max-w-3xl rounded-3xl p-3 shadow-xl"
            onSubmit={(e) => {
              e.preventDefault();
              const q = new FormData(e.currentTarget).get("q")?.toString().trim();
              router.push(q ? `/boutique?q=${encodeURIComponent(q)}` : "/boutique");
            }}
          >
            <label htmlFor="site-search" className="sr-only">{t.header.searchLabel}</label>
            <div className="flex gap-2">
              <input ref={searchRef} id="site-search" name="q" type="search" placeholder={t.header.searchPlaceholder} className="field rounded-full" />
              <button className="btn-gold">{t.header.search}</button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.div className="fixed inset-0 z-50 bg-black/60 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMenuOpen(false)} />
            <motion.nav
              aria-label={t.header.mobileNav}
              className="fixed inset-y-0 start-0 z-50 flex w-[min(88vw,380px)] flex-col overflow-y-auto bg-bg px-6 py-5 text-fg lg:hidden"
              initial={{ x: rtl ? "100%" : "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: rtl ? "100%" : "-100%" }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="flex items-center justify-between">
                <BrandLogo variant="monogram" className="h-10 w-auto" />
                <button type="button" className="grid size-11 place-items-center" aria-label={t.header.closeMenu} onClick={() => setMenuOpen(false)}>
                  <X className="size-5" />
                </button>
              </div>
              <ul className="mt-8 space-y-1">
                {[...NAV, { href: "/suivi-commande", label: t.nav.tracking }, { href: "/contact", label: t.nav.contact }].map((n) => (
                  <li key={n.href}>
                    <Link href={n.href} className={`block border-b border-line py-3 font-display text-2xl ${isActive(n.href) ? "text-amber" : ""}`}>
                      {n.label}
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href="/admin/login" className="mt-6 flex items-center justify-center gap-2 rounded-full border border-line py-3 text-sm transition-colors hover:text-amber">
                <LogIn className="size-4" /> {t.tabs.login}
              </Link>
              <div className="mt-8"><PrefsPanel /></div>
              <p className="mt-8 font-display text-lg text-amber italic">{t.common.tagline} ♡</p>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}

function TabLink({ href, label, icon: Icon, active }: { href: string; label: string; icon: typeof Home; active: boolean }) {
  return (
    <li>
      <Link href={href} aria-current={active ? "page" : undefined} className={`flex flex-col items-center gap-1 py-1.5 transition-colors ${active ? "text-amber" : "text-muted hover:text-fg"}`}>
        <Icon className="size-5" strokeWidth={active ? 2.2 : 1.7} />
        <span className="max-w-full truncate">{label}</span>
      </Link>
    </li>
  );
}
