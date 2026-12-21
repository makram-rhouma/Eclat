"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { signIn, type AuthState } from "@/features/admin/auth-actions";
import { useAdminI18n } from "@/i18n/admin/client";

export function LoginForm() {
  const [state, action, pending] = useActionState<AuthState, FormData>(signIn, {});
  const [show, setShow] = useState(false);
  const { t, msg } = useAdminI18n();
  return (
    <form action={action} className="a-card mt-8 space-y-4 p-6" noValidate>
      <div>
        <label htmlFor="email" className="a-label">{t.common.email}</label>
        <input id="email" name="email" type="email" autoComplete="username" required className="a-field" aria-invalid={!!state.error || undefined} aria-describedby={state.error ? "login-error" : undefined} />
      </div>
      <div>
        <label htmlFor="password" className="a-label">{t.login.password}</label>
        <div className="relative">
          <input id="password" name="password" type={show ? "text" : "password"} autoComplete="current-password" required className="a-field pe-11" aria-invalid={!!state.error || undefined} aria-describedby={state.error ? "login-error" : undefined} />
          <button type="button" onClick={() => setShow((v) => !v)} className="absolute inset-y-0 end-0 grid w-11 place-items-center text-fg/50 hover:text-fg" aria-label={show ? t.login.hide : t.login.show} aria-pressed={show}>
            {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
      </div>
      {state.error && <p id="login-error" role="alert" className="text-sm text-red-700 dark:text-red-300">{msg(state.error)}</p>}
      <button className="a-btn-gold w-full" disabled={pending}>{pending ? t.login.signingIn : t.login.signIn}</button>
      <Link href="/admin/reinitialiser" className="block text-center text-xs text-fg/50 underline-offset-4 hover:text-amber hover:underline">{t.login.forgot}</Link>
    </form>
  );
}
