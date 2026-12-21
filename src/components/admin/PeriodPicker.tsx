"use client";

import Link from "next/link";
import { fmt } from "@/i18n/config";
import { useAdminI18n } from "@/i18n/admin/client";
import { PERIODS } from "@/lib/reports";

export function PeriodPicker({ current, basePath }: { current: number; basePath: string }) {
  const { t } = useAdminI18n();
  return (
    <div className="inline-flex rounded-md border border-fg/10 p-0.5 text-xs" role="group" aria-label={t.common.period}>
      {PERIODS.map((p) => (
        <Link key={p} href={`${basePath}?periode=${p}`} aria-current={p === current ? "true" : undefined} className={`rounded px-3 py-2 ${p === current ? "bg-gold text-obsidian" : "text-fg/60 hover:text-fg"}`}>
          {fmt(t.common.days, { n: p })}
        </Link>
      ))}
    </div>
  );
}
