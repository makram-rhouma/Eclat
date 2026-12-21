"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BarChart3, Boxes, FileText, FolderTree, LayoutDashboard, LogOut, Menu, Package, Palette, Settings, ShoppingCart, Tags, Truck, Users, X } from "lucide-react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { signOut } from "@/features/admin/auth-actions";
import { PrefsButton } from "@/components/storefront/PrefsSwitcher";
import { useAdminI18n } from "@/i18n/admin/client";
import type { AdminDict } from "@/i18n/admin/fr";
import type { AppRole } from "@/lib/orders";

const E: AppRole[] = ["owner", "admin", "manager"];
const ALL: AppRole[] = ["owner", "admin", "manager", "fulfillment"];

export const ADMIN_NAV: { href: string; key: keyof AdminDict["nav"]; icon: typeof Package; roles: AppRole[] }[] = [
  { href: "/admin/dashboard", key: "dashboard", icon: LayoutDashboard, roles: ALL },
  { href: "/admin/commandes", key: "orders", icon: ShoppingCart, roles: ALL },
  { href: "/admin/produits", key: "products", icon: Package, roles: E },
  { href: "/admin/stock", key: "stock", icon: Boxes, roles: ALL },
  { href: "/admin/clients", key: "clients", icon: Users, roles: E },
  { href: "/admin/categories", key: "categories", icon: FolderTree, roles: E },
  { href: "/admin/promotions", key: "promotions", icon: Tags, roles: E },
  { href: "/admin/livraison", key: "shipping", icon: Truck, roles: E },
  { href: "/admin/contenu", key: "content", icon: FileText, roles: E },
  { href: "/admin/theme", key: "theme", icon: Palette, roles: E },
  { href: "/admin/rapports", key: "reports", icon: BarChart3, roles: E },
  { href: "/admin/parametres", key: "settings", icon: Settings, roles: ["owner", "admin"] as AppRole[] },
];

export function AdminShell({ role, name, children }: { role: AppRole; name: string; children: React.ReactNode }) {
  const { t } = useAdminI18n();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- ferme le menu mobile à chaque navigation
  useEffect(() => setOpen(false), [pathname]);
  const nav = ADMIN_NAV.filter((n) => n.roles.includes(role));

  const sidebar = (
    <nav aria-label={t.nav.label} className="flex h-full flex-col">
      <Link href="/admin/dashboard" className="flex items-center gap-3 px-5 py-6">
        <BrandLogo className="h-9 w-auto" />
      </Link>
      <ul className="flex-1 space-y-0.5 overflow-y-auto px-3">
        {nav.map((n) => {
          const active = pathname === n.href || pathname.startsWith(`${n.href}/`);
          return (
            <li key={n.href}>
              <Link href={n.href} aria-current={active ? "page" : undefined} className={`flex min-h-10 items-center gap-3 rounded-md px-3 text-sm transition-colors duration-150 ${active ? "bg-gold/14 text-amber" : "text-fg/65 hover:bg-fg/5 hover:text-fg"}`}>
                <n.icon className="size-4" strokeWidth={1.6} />
                {t.nav[n.key]}
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="border-t border-fg/8 p-4">
        <p className="truncate text-sm text-fg">{name}</p>
        <p className="text-xs text-fg/45">{t.roles[role]}</p>
        <div className="mt-3 flex items-center gap-2">
          <PrefsButton up />
          <Link href="/" target="_blank" className="a-btn flex-1 text-xs">{t.nav.viewSite}</Link>
          <form action={signOut}>
            <button className="a-btn px-3" aria-label={t.nav.signOut} title={t.nav.signOut}><LogOut className="size-4" /></button>
          </form>
        </div>
      </div>
    </nav>
  );

  return (
    <div className="min-h-svh bg-bg text-fg">
      <aside className="fixed inset-y-0 start-0 z-30 hidden w-60 border-e border-fg/8 bg-surface print:hidden lg:block">{sidebar}</aside>
      <div className="sticky top-0 z-30 flex items-center gap-3 border-b border-fg/8 bg-surface px-4 py-2 print:hidden lg:hidden">
        <button type="button" className="grid size-10 place-items-center" aria-label={t.nav.openMenu} aria-expanded={open} onClick={() => setOpen(true)}><Menu className="size-5" /></button>
        <BrandLogo className="h-8 w-auto" />
      </div>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button type="button" aria-label={t.nav.closeMenu} className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 start-0 w-64 overflow-y-auto bg-surface">
            <button type="button" className="absolute top-4 end-3 grid size-10 place-items-center" aria-label={t.nav.closeMenu} onClick={() => setOpen(false)}><X className="size-5" /></button>
            {sidebar}
          </aside>
        </div>
      )}
      <main className="px-4 py-6 sm:px-6 lg:ms-60 lg:px-10 lg:py-8 print:ms-0 print:bg-white print:text-black">{children}</main>
    </div>
  );
}

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl">{title}</h1>
        {description && <p className="mt-1 text-sm text-fg/50">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2 print:hidden">{actions}</div>}
    </div>
  );
}
