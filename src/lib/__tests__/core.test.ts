import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { discountPercent, estimateSubtotalMillimes, formatTnd, toMillimes } from "@/lib/money";
import { checkoutSchema, normalizeTunisianPhone, slugify, trackingSchema } from "@/lib/validation";
import { ORDER_TRANSITIONS, allowedTransitions, type OrderStatus } from "@/lib/orders";
import { salesByDay, summarize, parsePeriod, type ReportOrder } from "@/lib/reports";
import { sniffImageType } from "@/lib/images";
import { clampQty } from "@/features/cart/CartProvider";

describe("money", () => {
  it("compte en millimes sans erreur flottante", () => {
    expect(toMillimes(0.1) + toMillimes(0.2)).toBe(300);
    expect(toMillimes("25.000")).toBe(25000);
    expect(estimateSubtotalMillimes([{ unitPriceTnd: 18, quantity: 2 }, { unitPriceTnd: 22.5, quantity: 1 }])).toBe(58500);
  });
  it("formate en DT", () => {
    expect(formatTnd(25).replace(/\s/g, " ")).toBe("25 DT");
    expect(formatTnd(22.5).replace(/\s/g, " ")).toBe("22,500 DT");
  });
  it("pourcentage de remise", () => {
    expect(discountPercent(25, 29)).toBe(14);
    expect(discountPercent(25, 25)).toBeNull();
    expect(discountPercent(25, null)).toBeNull();
  });
});

describe("validation", () => {
  it("normalise les numéros tunisiens", () => {
    expect(normalizeTunisianPhone("+216 22 123 456")).toBe("22123456");
    expect(normalizeTunisianPhone("00216-98.765.432")).toBe("98765432");
    expect(normalizeTunisianPhone("21622123456")).toBe("22123456");
    expect(normalizeTunisianPhone("12345678")).toBeNull();
    expect(normalizeTunisianPhone("2212345")).toBeNull();
  });
  const base = {
    idempotency_key: crypto.randomUUID(), customer_name: "Sami Ben Ali", phone: "22 123 456", email: "",
    governorate: "Tunis", address: "12 rue de Marseille, Tunis", accept_terms: "on",
    items: [{ variant_id: crypto.randomUUID(), quantity: 2 }],
  };
  it("accepte une commande valide", () => {
    const r = checkoutSchema.safeParse(base);
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.phone).toBe("22123456");
  });
  it("refuse sans consentement, panier vide ou quantité excessive", () => {
    expect(checkoutSchema.safeParse({ ...base, accept_terms: undefined }).success).toBe(false);
    expect(checkoutSchema.safeParse({ ...base, items: [] }).success).toBe(false);
    expect(checkoutSchema.safeParse({ ...base, items: [{ variant_id: crypto.randomUUID(), quantity: 21 }] }).success).toBe(false);
  });
  it("valide la référence de suivi", () => {
    expect(trackingSchema.safeParse({ reference: "ec261221-1001", phone: "22123456" }).success).toBe(true);
    expect(trackingSchema.safeParse({ reference: "1001", phone: "22123456" }).success).toBe(false);
  });
  it("slugify", () => expect(slugify("Ambre Signature — Édition N°1")).toBe("ambre-signature-edition-n-1"));
});

describe("statuts de commande", () => {
  it("le miroir TS correspond à allowed_order_transitions (SQL)", () => {
    const sql = readFileSync("supabase/migrations/20261221000002_security_and_logic.sql", "utf8");
    const fromSql: Record<string, string[]> = {};
    for (const m of sql.matchAll(/when '(\w+)' then array\[([^\]]*)\]::public\.order_status\[\]/g)) {
      fromSql[m[1]!] = [...m[2]!.matchAll(/'(\w+)'/g)].map((x) => x[1]!);
    }
    const fromTs = Object.fromEntries(Object.entries(ORDER_TRANSITIONS).filter(([, v]) => v.length));
    expect(fromSql).toEqual(fromTs);
  });
  it("la logistique ne peut pas annuler", () => {
    expect(allowedTransitions("pending", "fulfillment")).not.toContain("cancelled");
    expect(allowedTransitions("pending", "manager")).toContain("cancelled");
    expect(allowedTransitions("delivered", "owner")).toEqual(["returned"]);
  });
});

describe("rapports", () => {
  const now = new Date("2026-12-21T10:00:00Z");
  const o = (total: number, s: OrderStatus, at = "2026-12-21T09:00:00Z"): ReportOrder => ({ id: crypto.randomUUID(), total_tnd: total, order_status: s, created_at: at });
  it("série journalière continue hors annulations", () => {
    const s = salesByDay([o(25, "delivered"), o(18, "cancelled"), o(30, "pending", "2026-12-20T09:00:00Z")], 7, now);
    expect(s).toHaveLength(7);
    expect(s.at(-1)).toEqual({ day: "2026-12-21", orders: 1, total: 25 });
    expect(s.at(-2)?.total).toBe(30);
  });
  it("résumé", () => {
    const r = summarize([o(25, "delivered"), o(18.5, "delivered"), o(10, "cancelled"), o(10, "pending")]);
    expect(r).toMatchObject({ received: 4, delivered: 2, deliveredRevenue: 43.5, averageBasket: 21.75, cancellationRate: 0.25 });
  });
  it("période par défaut", () => expect(parsePeriod("abc")).toBe(30));
});

describe("divers", () => {
  it("détecte le type réel des images", () => {
    expect(sniffImageType(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).toBe("image/png");
    expect(sniffImageType(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe("image/jpeg");
    expect(sniffImageType(new TextEncoder().encode("<svg onload=alert(1)>"))).toBeNull();
  });
  it("borne les quantités du panier", () => {
    expect(clampQty(0, 5)).toBe(1);
    expect(clampQty(9, 5)).toBe(5);
    expect(clampQty(50, 100)).toBe(20);
  });
});
