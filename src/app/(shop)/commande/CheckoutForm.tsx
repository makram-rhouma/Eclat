"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { Banknote, Lock, Trash2 } from "lucide-react";
import { lineKey, useCart } from "@/features/cart/CartProvider";
import { useI18n } from "@/i18n/client";
import { fmt } from "@/i18n/config";
import { BOTTLE_COLORS } from "@/lib/bottle";
import { useQuote, useStoredCoupon } from "@/features/cart/useQuote";
import { useQuoteIssues } from "@/features/cart/useQuoteIssues";
import { placeOrder, type CheckoutState } from "@/features/checkout/actions";
import { CouponForm, OrderSummary } from "@/components/storefront/OrderSummary";
import { ProductImage } from "@/components/brand/ProductImage";
import { QuantityStepper } from "@/components/storefront/CartItem";
import { formatTnd } from "@/lib/money";
import type { Governorate } from "@/lib/shipping";

function Field({ name, label, error, required, children, hint }: { name: string; label: string; error?: string; required?: boolean; hint?: string; children: React.ReactElement<React.InputHTMLAttributes<HTMLInputElement>> }) {
  const { t } = useI18n();
  return (
    <div>
      <label htmlFor={name} className="label">
        {label} {required ? <span aria-hidden className="text-danger">*</span> : <span className="font-normal text-muted">({t.common.optional})</span>}
      </label>
      {children}
      {hint && !error && <p id={`${name}-hint`} className="mt-1 text-xs text-muted">{hint}</p>}
      {error && <p id={`${name}-error`} className="field-error">{t.errors[error] ?? error}</p>}
    </div>
  );
}

export function CheckoutForm({ governorates }: { governorates: Governorate[] }) {
  const { t } = useI18n();
  const { lines, ready, setQuantity, remove } = useCart();
  const [coupon, setCoupon] = useStoredCoupon();
  const [governorate, setGovernorate] = useState("");
  // Clé d'idempotence stable pour cette page : un double envoi ne crée qu'une commande.
  const [idempotencyKey] = useState(() => crypto.randomUUID());
  const [state, action, pending] = useActionState<CheckoutState, FormData>(placeOrder, {});
  const { quote, couponMessage, error, loading } = useQuote(lines, governorate, coupon, ready);
  const issues = useQuoteIssues(quote);
  const errorRef = useRef<HTMLDivElement>(null);
  const f = state.fields ?? {};
  const a = (name: string) => ({ id: name, name, defaultValue: state.values?.[name], "aria-invalid": !!f[name] || undefined, "aria-describedby": f[name] ? `${name}-error` : undefined });

  useEffect(() => {
    if (state.error) errorRef.current?.focus();
  }, [state]);

  if (!ready) return <div className="container-lux py-20"><div className="skeleton h-60 w-full" /></div>;
  if (lines.length === 0) {
    return (
      <div className="container-lux py-28 text-center">
        <h1 className="font-display text-5xl">{t.cart.empty}</h1>
        <Link href="/boutique" className="btn-gold mt-8">{t.cart.discover}</Link>
      </div>
    );
  }

  const blocked = Object.keys(issues).length > 0;
  const shippingUnavailable = quote?.shipping_error === "SHIPPING_ZONE_UNAVAILABLE";

  return (
    <div className="container-lux py-12 lg:py-16">
      <h1 className="font-display text-5xl sm:text-6xl">{t.checkout.title}</h1>
      <p className="mt-2 text-muted">{t.checkout.subtitle}</p>

      <form action={action} noValidate className="mt-10 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
        <input type="hidden" name="idempotency_key" value={idempotencyKey} />
        <input type="hidden" name="items" value={JSON.stringify(lines.map((l) => ({ variant_id: l.variantId, quantity: l.quantity, bottle_color: l.color })))} />
        <input type="hidden" name="coupon_code" value={coupon && !couponMessage ? coupon : ""} />

        <div className="space-y-10">
          {state.error && (
            <div ref={errorRef} tabIndex={-1} role="alert" className="rounded-2xl border border-danger/30 bg-danger/8 p-4 text-sm text-danger outline-none">
              <p className="font-semibold">{t.errors[state.error] ?? t.errors.GENERIC}</p>
              {state.stockIssues && state.stockIssues.length > 0 && (
                <ul className="mt-2 list-disc ps-5">
                  {state.stockIssues.map((s) => <li key={s.variant_id}>{fmt(t.checkout.stockLine, { name: s.name, n: s.available })}</li>)}
                </ul>
              )}
              {Object.keys(f).length > 0 && (
                <ul className="mt-2 list-disc ps-5">
                  {Object.entries(f).map(([k, msg]) => <li key={k}><a href={`#${k}`} className="underline">{t.errors[msg] ?? msg}</a></li>)}
                </ul>
              )}
            </div>
          )}

          <fieldset className="space-y-4">
            <legend className="mb-2 font-display text-3xl">{t.checkout.contact}</legend>
            <Field name="customer_name" label={t.checkout.name} required error={f.customer_name}>
              <input {...a("customer_name")} autoComplete="name" required maxLength={120} className="field" />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field name="phone" label={t.checkout.phone} required error={f.phone} hint={t.checkout.phoneHint}>
                <input {...a("phone")} type="tel" inputMode="tel" autoComplete="tel" required dir="ltr" className="field text-start" />
              </Field>
              <Field name="email" label={t.checkout.email} error={f.email} hint={t.checkout.emailHint}>
                <input {...a("email")} type="email" autoComplete="email" dir="ltr" className="field text-start" />
              </Field>
            </div>
          </fieldset>

          <fieldset className="space-y-4">
            <legend className="mb-2 font-display text-3xl">{t.checkout.address}</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field name="governorate" label={t.checkout.governorate} required error={f.governorate ?? (shippingUnavailable ? t.checkout.govUnavailable : undefined)}>
                {/* key : React ne réapplique pas defaultValue d’un <select> ; le remontage survit à la réinitialisation du formulaire */}
                <select key={state.values?.governorate} {...a("governorate")} defaultValue={state.values?.governorate ?? governorate} required onChange={(e) => setGovernorate(e.target.value)} className="field">
                  <option value="">{t.checkout.choose}</option>
                  {governorates.map((g) => <option key={g.governorate}>{g.governorate}</option>)}
                </select>
              </Field>
              <Field name="delegation" label={t.checkout.delegation} error={f.delegation}>
                <input {...a("delegation")} autoComplete="address-level2" maxLength={80} className="field" />
              </Field>
            </div>
            <Field name="address" label={t.checkout.street} required error={f.address}>
              <input {...a("address")} autoComplete="street-address" required maxLength={300} className="field" />
            </Field>
            <Field name="landmark" label={t.checkout.landmark} error={f.landmark}>
              <input {...a("landmark")} maxLength={200} className="field" />
            </Field>
            <Field name="customer_note" label={t.checkout.note} error={f.customer_note}>
              <input {...a("customer_note")} maxLength={500} className="field" />
            </Field>
          </fieldset>

          <fieldset>
            <legend className="mb-3 font-display text-3xl">{t.checkout.payment}</legend>
            <label className="flex items-center gap-3 rounded-2xl border-2 border-gold bg-surface p-4">
              <input type="radio" name="payment_method" value="cod" defaultChecked readOnly className="size-4 accent-gold" />
              <Banknote className="size-5 text-amber" />
              <span><span className="block font-semibold">{t.checkout.cod}</span><span className="text-sm text-muted">{t.checkout.codText}</span></span>
            </label>
          </fieldset>
        </div>

        <div className="space-y-4 lg:sticky lg:top-28 lg:self-start">
          <OrderSummary quote={quote} loading={loading} error={error}>
            <ul className="mt-5 space-y-3 border-t border-line pt-4">
              {lines.map((l) => (
                <li key={lineKey(l)} className="flex items-start gap-3 text-sm">
                  <span className="relative h-14 w-11 shrink-0 overflow-hidden rounded-xl bg-surface-2"><ProductImage path={l.imagePath} alt="" theme={l.theme} color={l.color} sizes="44px" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate">{l.name} {l.volumeMl && <span className="text-muted">· {l.volumeMl} ml</span>}</span>
                    <span className="flex items-center gap-1 text-xs text-muted"><span className="size-2.5 rounded-full" style={{ background: BOTTLE_COLORS[l.color].swatch }} />{t.bottle.colors[l.color]}</span>
                    {issues[l.variantId] && <span className="block text-xs text-danger">{issues[l.variantId]}</span>}
                    <span className="mt-1.5 flex items-center gap-1">
                      <QuantityStepper value={l.quantity} max={l.maxQty} label={l.name} onChange={(v) => setQuantity(lineKey(l), v)} />
                      <button type="button" onClick={() => remove(lineKey(l))} aria-label={`${t.cart.remove} — ${l.name}`} title={t.cart.remove} className="grid size-10 place-items-center rounded-full text-muted transition-colors hover:text-danger"><Trash2 className="size-4" /></button>
                    </span>
                  </span>
                  <span className="self-start font-medium">{formatTnd((l.unitPriceTnd * 1000 * l.quantity) / 1000)}</span>
                </li>
              ))}
            </ul>
            <CouponForm coupon={coupon} onChange={setCoupon} message={couponMessage} />
            <label className="mt-5 flex items-start gap-3 text-sm">
              <input type="checkbox" name="accept_terms" required aria-invalid={!!f.accept_terms} className="mt-0.5 size-5 shrink-0 accent-gold" />
              <span>
                {t.checkout.terms1} <Link href="/conditions-generales" target="_blank" className="underline">{t.checkout.termsLink}</Link> {t.checkout.and} <Link href="/confidentialite" target="_blank" className="underline">{t.checkout.privacyLink}</Link>.
              </span>
            </label>
            {f.accept_terms && <p className="field-error">{t.errors[f.accept_terms] ?? f.accept_terms}</p>}
            {blocked && <p className="mt-3 text-sm text-danger" role="alert">{t.checkout.blocked} <Link href="/panier" className="underline">{t.checkout.editCart}</Link></p>}
            <button type="submit" disabled={pending || blocked || shippingUnavailable} className="btn-gold mt-5 w-full" data-testid="place-order">
              <Lock className="size-4" /> {pending ? t.checkout.submitting : `${t.checkout.confirm}${quote && !quote.shipping_error ? ` · ${formatTnd(quote.total_tnd)}` : ""}`}
            </button>
            <p className="mt-3 text-center text-xs text-muted">{t.checkout.verified}</p>
          </OrderSummary>
        </div>
      </form>
    </div>
  );
}
