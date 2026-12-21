import "server-only";
import { revalidatePath } from "next/cache";
import { assertStaff, type StaffSession } from "@/lib/auth";
import { errorMessage, type AppRole } from "@/lib/orders";

export type ActionState = { ok?: boolean; error?: string; message?: string; id?: string; path?: string };

/**
 * Enveloppe commune des server actions admin : vérification du rôle côté serveur,
 * conversion des erreurs SQL en messages lisibles, invalidation du cache storefront.
 */
export async function adminAction(roles: AppRole[], fn: (s: StaffSession) => Promise<ActionState | void>, revalidate = true): Promise<ActionState> {
  let session: StaffSession;
  try {
    session = await assertStaff(roles);
  } catch {
    return { error: errorMessage("FORBIDDEN") };
  }
  try {
    const result = (await fn(session)) ?? { ok: true };
    if (revalidate) revalidatePath("/", "layout");
    return result;
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    console.error("admin action", msg);
    return { error: errorMessage(msg, "Action impossible. Vérifiez les données saisies.") };
  }
}

/** Lève l'erreur Supabase pour qu'adminAction la traduise. */
// Sans erreur, data est non nul pour les requêtes .select() ; ignoré pour les écritures sans retour.
export function check<T>(res: { data: T; error: { message: string; details?: string } | null }): NonNullable<T> {
  if (res.error) throw new Error(`${res.error.message} ${res.error.details ?? ""}`);
  return res.data as NonNullable<T>;
}
