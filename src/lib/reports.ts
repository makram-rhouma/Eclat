import { toMillimes } from "@/lib/money";
import type { OrderStatus } from "@/lib/orders";

export type ReportOrder = { id: string; total_tnd: number; order_status: OrderStatus; created_at: string };

const TZ = "Africa/Tunis";
/** Jour calendaire tunisien (YYYY-MM-DD) d'un horodatage. */
export const tunisDay = (d: Date | string) => new Date(d).toLocaleDateString("sv-SE", { timeZone: TZ });

export const PERIODS = [7, 30, 90] as const;
export function parsePeriod(v: unknown): (typeof PERIODS)[number] {
  const n = Number(v);
  return (PERIODS as readonly number[]).includes(n) ? (n as 7 | 30 | 90) : 30;
}
export function periodStart(days: number, now = new Date()): Date {
  return new Date(now.getTime() - (days - 1) * 86_400_000 - 12 * 3_600_000);
}

/** Commandes "vendues" : hors annulations / échecs / retours. */
export const COUNTED: OrderStatus[] = ["pending", "confirmed", "preparing", "shipped", "delivered"];

/** Série journalière continue (jours sans vente = 0), montants en millimes entiers. */
export function salesByDay(orders: ReportOrder[], days: number, now = new Date()) {
  const series = new Map<string, { day: string; orders: number; millimes: number }>();
  for (let i = days - 1; i >= 0; i--) {
    const day = tunisDay(new Date(now.getTime() - i * 86_400_000));
    series.set(day, { day, orders: 0, millimes: 0 });
  }
  for (const o of orders) {
    if (!COUNTED.includes(o.order_status)) continue;
    const point = series.get(tunisDay(o.created_at));
    if (point) {
      point.orders += 1;
      point.millimes += toMillimes(o.total_tnd);
    }
  }
  return [...series.values()].map((p) => ({ day: p.day, orders: p.orders, total: p.millimes / 1000 }));
}

export function summarize(orders: ReportOrder[]) {
  const by = (s: OrderStatus[]) => orders.filter((o) => s.includes(o.order_status));
  const delivered = by(["delivered"]);
  const deliveredMillimes = delivered.reduce((s, o) => s + toMillimes(o.total_tnd), 0);
  const cancelled = by(["cancelled", "failed_delivery", "returned"]).length;
  return {
    received: orders.length,
    confirmed: by(["confirmed", "preparing", "shipped", "delivered", "returned", "failed_delivery"]).length,
    delivered: delivered.length,
    deliveredRevenue: deliveredMillimes / 1000,
    averageBasket: delivered.length ? Math.round(deliveredMillimes / delivered.length) / 1000 : 0,
    cancellationRate: orders.length ? cancelled / orders.length : 0,
  };
}
