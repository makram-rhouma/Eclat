"use client";

import Link from "next/link";
import { useActionState } from "react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { requestPasswordReset, updatePassword, type AuthState } from "@/features/admin/auth-actions";
import { useAdminI18n } from "@/i18n/admin/client";

export function ResetForms({ fromLink }: { fromLink: boolean }) {
  // Après le lien email, /admin/auth/callback ouvre une session puis redirige ici avec ?etape=nouveau.
  const [reqState, reqAction, reqPending] = useActionState<AuthState, FormData>(requestPasswordReset, {});
  const [updState, updAction, updPending] = useActionState<AuthState, FormData>(updatePassword, {});
  const { t, msg } = useAdminI18n();

  return (
    <main className="grid min-h-svh place-items-center bg-bg px-5 text-fg">
      <div className="w-full max-w-sm">
        <BrandLogo variant="monogram" className="mx-auto h-20 w-auto" />
        <h1 className="mt-6 text-center font-display text-3xl">{t.reset.title}</h1>
        <form action={reqAction} className="a-card mt-8 space-y-4 p-6">
          <p className="text-sm text-fg/60">{t.reset.requestText}</p>
          <label htmlFor="email" className="a-label">{t.common.email}</label>
          <input id="email" name="email" type="email" required autoComplete="username" className="a-field" />
          {reqState.error && <p role="alert" className="text-sm text-red-700 dark:text-red-300">{msg(reqState.error)}</p>}
          {reqState.info && <p role="status" className="text-sm text-emerald-700 dark:text-emerald-300">{msg(reqState.info)}</p>}
          <button className="a-btn-gold w-full" disabled={reqPending}>{t.reset.send}</button>
        </form>
        <form action={updAction} className={`a-card mt-4 space-y-4 p-6 ${fromLink ? "ring-1 ring-gold" : ""}`}>
          <p className="text-sm text-fg/60">{t.reset.fromLink}</p>
          <label htmlFor="password" className="a-label">{t.reset.newPassword}</label>
          <input id="password" name="password" type="password" required minLength={10} autoComplete="new-password" className="a-field" />
          <label htmlFor="confirm" className="a-label">{t.reset.confirmation}</label>
          <input id="confirm" name="confirm" type="password" required autoComplete="new-password" className="a-field" />
          {updState.error && <p role="alert" className="text-sm text-red-700 dark:text-red-300">{msg(updState.error)}</p>}
          <button className="a-btn w-full" disabled={updPending}>{t.common.save}</button>
        </form>
        <Link href="/admin/login" className="mt-6 block text-center text-xs text-fg/50 hover:text-amber">{t.reset.backToLogin}</Link>
      </div>
    </main>
  );
}
