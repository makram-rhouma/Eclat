import { NextResponse, type NextRequest } from "next/server";
import { EDITOR_ROLES, getStaffSession } from "@/lib/auth";
import { ordersQuery, parseOrderFilters } from "@/lib/admin-orders";
import { ORDER_STATUS_LABEL, type OrderStatus } from "@/lib/orders";

// Neutralise l'injection de formules dans Excel/LibreOffice (=, +, -, @ en tête de cellule).
const cell = (v: unknown) => {
  let s = v === null || v === undefined ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};

/** Export CSV filtré — réservé owner/admin/manager (données personnelles). */
export async function GET(request: NextRequest) {
  const session = await getStaffSession();
  if (!session || !EDITOR_ROLES.includes(session.role)) return new NextResponse("Accès refusé", { status: 403 });

  const f = parseOrderFilters(Object.fromEntries(request.nextUrl.searchParams));
  const { data, error } = await ordersQuery(
    session.supabase,
    f,
    "order_number, created_at, order_status, payment_status, customer_name, phone, email, governorate, delegation, address, subtotal_tnd, discount_tnd, shipping_fee_tnd, total_tnd",
  ).limit(5000);
  if (error) return new NextResponse("Export impossible", { status: 500 });

  type Row = Record<string, unknown> & { order_status: OrderStatus };
  const headers = ["Référence", "Date", "Statut", "Paiement", "Client", "Téléphone", "Email", "Gouvernorat", "Délégation", "Adresse", "Sous-total", "Remise", "Livraison", "Total"];
  const lines = (data as unknown as Row[]).map((o) =>
    [o.order_number, o.created_at, ORDER_STATUS_LABEL[o.order_status], o.payment_status, o.customer_name, o.phone, o.email, o.governorate, o.delegation, o.address, o.subtotal_tnd, o.discount_tnd, o.shipping_fee_tnd, o.total_tnd].map(cell).join(";"),
  );
  // BOM UTF-8 + séparateur ";" : ouverture directe dans Excel (paramètres régionaux FR).
  const csv = "\uFEFF" + [headers.map(cell).join(";"), ...lines].join("\r\n");
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="commandes-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
