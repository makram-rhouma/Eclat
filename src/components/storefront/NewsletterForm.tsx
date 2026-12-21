"use client";

import { useActionState } from "react";
import { subscribeNewsletter, type NewsletterState } from "@/features/checkout/actions";
import { useI18n } from "@/i18n/client";

export function NewsletterForm() {
  const { t } = useI18n();
  const [state, action, pending] = useActionState<NewsletterState, FormData>(subscribeNewsletter, {});
  if (state.ok) return <p className="text-sm text-gold-soft" role="status">{t.newsletter.thanks}</p>;
  return (
    <form action={action} className="space-y-3" noValidate>
      <label htmlFor="nl-email" className="text-sm">{t.newsletter.label}</label>
      <div className="flex gap-2">
        <input id="nl-email" name="email" type="email" required autoComplete="email" placeholder={t.newsletter.placeholder} dir="ltr" className="min-h-11 w-full rounded-full border border-white/15 bg-white/5 px-3 text-sm text-ivory placeholder:text-ivory/35 focus:border-gold focus:outline-none" aria-describedby="nl-msg" />
        <button className="btn-gold px-4" disabled={pending}>OK</button>
      </div>
      <label className="flex items-start gap-2 text-xs text-ivory/60">
        <input type="checkbox" name="consent" required className="mt-0.5 size-4 accent-gold" />
        {t.newsletter.consent}
      </label>
      <p id="nl-msg" role="alert" className="text-xs text-[#f0a191]">{state.error && (t.errors[state.error] ?? t.errors.GENERIC)}</p>
    </form>
  );
}
