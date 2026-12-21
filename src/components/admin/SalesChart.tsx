"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { fmt, LOCALE_META } from "@/i18n/config";
import { useAdminI18n } from "@/i18n/admin/client";
import { formatTnd } from "@/lib/money";

export function SalesChart({ data }: { data: { day: string; orders: number; total: number }[] }) {
  const { t, locale } = useAdminI18n();
  const label = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString(LOCALE_META[locale].intl, { day: "2-digit", month: "short" });
  const tick = { fill: "currentColor", fontSize: 11 };
  return (
    // Couleurs via tokens CSS : le graphique suit le mode clair/sombre et la couleur du site.
    <div dir="ltr" className="h-64 w-full text-fg/45" role="img" aria-label={fmt(t.dash.chartLabel, { n: data.reduce((s, d) => s + d.orders, 0) })}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
          <defs>
            <linearGradient id="gold-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" style={{ stopColor: "var(--color-gold)", stopOpacity: 0.35 }} />
              <stop offset="1" style={{ stopColor: "var(--color-gold)", stopOpacity: 0 }} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="currentColor" strokeOpacity={0.15} vertical={false} />
          <XAxis dataKey="day" tickFormatter={label} tick={tick} axisLine={false} tickLine={false} minTickGap={24} />
          <YAxis tick={tick} axisLine={false} tickLine={false} width={48} />
          <Tooltip
            contentStyle={{ background: "var(--color-surface)", border: "1px solid var(--color-line)", borderRadius: 6, color: "var(--color-fg)", fontSize: 12 }}
            labelFormatter={(d) => label(String(d))}
            formatter={(v, _n, p) => [`${formatTnd(Number(v))} · ${(p.payload as { orders: number }).orders} ${t.dash.chartOrders}`, t.dash.chartSales]}
          />
          <Area type="monotone" dataKey="total" style={{ stroke: "var(--color-gold)" }} strokeWidth={2} fill="url(#gold-area)" isAnimationActive={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
