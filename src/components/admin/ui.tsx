"use client";

import Link from "next/link";
import { useAdminI18n } from "@/i18n/admin/client";
import type { OrderStatus } from "@/lib/orders";

const STATUS_TONE: Record<OrderStatus, string> = {
  pending: "bg-amber-400/15 text-amber-700 dark:text-amber-300",
  confirmed: "bg-sky-400/15 text-sky-700 dark:text-sky-300",
  preparing: "bg-violet-400/15 text-violet-700 dark:text-violet-300",
  shipped: "bg-indigo-400/15 text-indigo-700 dark:text-indigo-300",
  delivered: "bg-emerald-400/15 text-emerald-700 dark:text-emerald-300",
  cancelled: "bg-fg/10 text-fg/60",
  failed_delivery: "bg-red-400/15 text-red-700 dark:text-red-300",
  returned: "bg-orange-400/15 text-orange-700 dark:text-orange-300",
};

export function StatusPill({ status }: { status: OrderStatus }) {
  const { t } = useAdminI18n();
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${STATUS_TONE[status]}`}>{t.status[status]}</span>;
}

export function StatCard({ label, value, hint, tone = "default" }: { label: string; value: string; hint?: string; tone?: "default" | "warn" }) {
  return (
    <div className="a-card p-5">
      <p className="text-xs tracking-wide text-fg/50">{label}</p>
      <p className={`mt-2 font-display text-4xl lining-nums tabular-nums ${tone === "warn" ? "text-amber-700 dark:text-amber-300" : "text-fg"}`}>{value}</p>
      {hint && <p className="mt-1 text-xs text-fg/40">{hint}</p>}
    </div>
  );
}

export function EmptyState({ title, text, action }: { title: string; text?: string; action?: { href: string; label: string } }) {
  return (
    <div className="a-card px-6 py-14 text-center">
      <p className="font-display text-2xl">{title}</p>
      {text && <p className="mt-2 text-sm text-fg/50">{text}</p>}
      {action && <Link href={action.href} className="a-btn-gold mt-5">{action.label}</Link>}
    </div>
  );
}

export function FormSection({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="a-card p-5 sm:p-6">
      <h2 className="text-sm font-semibold tracking-wide text-fg">{title}</h2>
      {description && <p className="mt-1 text-xs text-fg/45">{description}</p>}
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

/** Message d'une server action, traduit (les actions répondent en français). */
export function ActionMessage({ state }: { state: { ok?: boolean; error?: string; message?: string; info?: string } }) {
  const { t, msg } = useAdminI18n();
  if (state.error) return <p role="alert" className="text-sm text-red-700 dark:text-red-300">{msg(state.error)}</p>;
  if (state.ok || state.info) return <p role="status" className="text-sm text-emerald-700 dark:text-emerald-300">{msg(state.message ?? state.info) ?? t.common.saved}</p>;
  return null;
}

