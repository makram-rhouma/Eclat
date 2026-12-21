import "server-only";
import { createPublicClient } from "@/lib/supabase/public";

export type Governorate = { governorate: string; fee_tnd: number; free_from_tnd: number | null; eta_text: string | null };

/** Gouvernorats livrés (zones actives configurées dans l'admin). */
export async function getActiveGovernorates(): Promise<Governorate[]> {
  const { data } = await createPublicClient()
    .from("shipping_zones")
    .select("governorate, fee_tnd, free_from_tnd, eta_text")
    .eq("is_active", true)
    .is("delegation", null)
    .order("governorate");
  return data ?? [];
}
