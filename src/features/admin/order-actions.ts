"use server";

import { z } from "zod";
import { adminAction, check, type ActionState } from "@/features/admin/helpers";
import { STAFF_ROLES } from "@/lib/auth";

const ORDER_STATUSES = ["pending", "confirmed", "preparing", "shipped", "delivered", "cancelled", "failed_delivery", "returned"] as const;

const schema = z.object({
  order_id: z.uuid(),
  status: z.enum(ORDER_STATUSES),
  note: z.string().trim().max(500).optional(),
});

/** Transition validée par set_order_status (rôle, transition autorisée, restitution de stock idempotente, historique, audit). */
export async function changeOrderStatus(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: "Requête invalide." };
  return adminAction(STAFF_ROLES, async ({ supabase }) => {
    check(await supabase.rpc("set_order_status", { p_order_id: parsed.data.order_id, p_status: parsed.data.status, p_note: parsed.data.note ?? "" }));
    return { ok: true, message: "Statut mis à jour." };
  });
}
