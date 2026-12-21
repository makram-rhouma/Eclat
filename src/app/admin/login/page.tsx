import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { LoginForm } from "@/app/admin/login/LoginForm";
import { getAdminI18n } from "@/i18n/admin";
import { getStaffSession } from "@/lib/auth";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getAdminI18n()).t.login.title, robots: { index: false } };
}

export default async function AdminLoginPage({ searchParams }: PageProps<"/admin/login">) {
  if (await getStaffSession()) redirect("/admin/dashboard");
  const sp = await searchParams;
  const { t } = await getAdminI18n();
  return (
    <main className="relative grid min-h-svh place-items-center overflow-hidden bg-bg px-5 text-fg">
      <div aria-hidden className="animate-drift absolute top-[-20%] left-1/2 size-[60vmax] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--color-gold)_16%,transparent),transparent_60%)]" />
      <div className="relative w-full max-w-sm">
        <BrandLogo variant="monogram" className="mx-auto h-24 w-auto" />
        <h1 className="mt-6 text-center font-display text-3xl">{t.login.title}</h1>
        <p className="mt-1 text-center text-sm text-fg/50">{t.login.subtitle}</p>
        {sp.lien === "invalide" && <p role="alert" className="mt-4 rounded-md bg-danger/20 px-3 py-2 text-sm text-red-700 dark:text-red-200">{t.login.linkInvalid}</p>}
        <LoginForm />
      </div>
    </main>
  );
}
