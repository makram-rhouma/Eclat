"use client";

import { Check } from "lucide-react";
import { TRACKING_STEPS, type OrderStatus } from "@/lib/orders";
import { useI18n } from "@/i18n/client";
import { LOCALE_META, fmt as fmtStatus } from "@/i18n/config";

export function OrderStatusTimeline({ status, history }: { status: string; history: { status: string; at: string }[] }) {
  const { t, locale } = useI18n();
  const s = status as OrderStatus;
  const issue = !TRACKING_STEPS.includes(s);
  const reachedIndex = issue ? Math.max(...history.map((h) => TRACKING_STEPS.indexOf(h.status as OrderStatus))) : TRACKING_STEPS.indexOf(s);
  const at = (st: string) => history.findLast((h) => h.status === st)?.at;
  const fmtDate = (d?: string) => (d ? new Date(d).toLocaleString(LOCALE_META[locale].intl, { dateStyle: "short", timeStyle: "short" }) : "");

  return (
    <div className="mt-6">
      {issue && (
        <p className="mb-5 rounded-2xl bg-amber/10 px-4 py-3 text-sm font-medium text-amber">
          {fmtStatus(t.tracking.current, { status: t.status[s] ?? s })} {at(s) && `· ${fmtDate(at(s))}`}. {t.tracking.contact}
        </p>
      )}
      <ol className="grid gap-4 sm:grid-cols-5">
        {TRACKING_STEPS.map((step, i) => {
          const done = i <= reachedIndex;
          return (
            <li key={step} className="flex items-center gap-3 sm:flex-col sm:items-start sm:gap-2" aria-current={step === s ? "step" : undefined}>
              <span className={`grid size-8 shrink-0 place-items-center rounded-full border ${done ? "border-gold bg-gold text-obsidian" : "border-line text-muted"}`}>
                {done ? <Check className="size-4" /> : i + 1}
              </span>
              <span>
                <span className={`block text-sm ${done ? "font-semibold" : "text-muted"}`}>{t.status[step]}</span>
                <span className="block text-xs text-muted">{fmtDate(at(step))}</span>
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
