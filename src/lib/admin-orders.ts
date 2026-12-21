import "server-only";
import type { StaffSession } from "@/lib/auth";
import { ORDER_STATUS_LABEL, type OrderStatus } from "@/lib/orders";

export type OrderFilters = { statut?: OrderStatus; q?: string; gouvernorat?: string; du?: string; au?: string; page: number };

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.trim() || undefined;
const isDate = (v?: string) => (v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : undefined);

export function parseOrderFilters(sp: Record<string, string | string[] | undefined>): OrderFilters {
  const statut = one(sp.statut);
  return {
    statut: statut && statut in ORDER_STATUS_LABEL ? (statut as OrderStatus) : undefined,
    q: one(sp.q)?.slice(0, 60),
    gouvernorat: one(sp.gouvernorat),
    du: isDate(one(sp.du)),
    au: isDate(one(sp.au)),
    page: Math.max(1, Number(one(sp.page)) || 1),
  };
}

/** Requête commandes filtrée (RLS : personnel uniquement). */
export function ordersQuery(supabase: StaffSession["supabase"], f: OrderFilters, columns: string, opts?: { count?: "exact" }) {
  let q = supabase.from("orders").select(columns, opts).order("created_at", { ascending: false });
  if (f.statut) q = q.eq("order_status", f.statut);
  if (f.gouvernorat) q = q.eq("governorate", f.gouvernorat);
  if (f.du) q = q.gte("created_at", `${f.du}T00:00:00+01:00`);
  if (f.au) q = q.lte("created_at", `${f.au}T23:59:59+01:00`);
  if (f.q) {
    // Échappe les caractères spéciaux du filtre PostgREST.
    const term = f.q.replace(/[,()*%\\]/g, " ").trim();
    const digits = term.replace(/\D/g, "");
    const parts = [`order_number.ilike.*${term}*`, `customer_name.ilike.*${term}*`];
    if (digits.length >= 4) parts.push(`phone.like.*${digits}*`);
    if (term) q = q.or(parts.join(","));
  }
  return q;
}
