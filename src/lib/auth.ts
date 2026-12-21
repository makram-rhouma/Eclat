import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import type { AppRole } from "@/lib/orders";

export const STAFF_ROLES: AppRole[] = ["owner", "admin", "manager", "fulfillment"];
export const EDITOR_ROLES: AppRole[] = ["owner", "admin", "manager"];
export const STORE_ADMIN_ROLES: AppRole[] = ["owner", "admin"];

export type StaffSession = {
  userId: string;
  email: string | null;
  role: AppRole;
  name: string;
  supabase: Awaited<ReturnType<typeof createClient>>;
};

/** Rôle lu dans profiles (source serveur, non modifiable par l'utilisateur) — jamais depuis les metadata. */
export const getStaffSession = cache(async (): Promise<StaffSession | null> => {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return null;
  const { data: profile } = await supabase
    .from("profiles")
    .select("role, first_name, last_name")
    .eq("id", auth.user.id)
    .single();
  if (!profile || !STAFF_ROLES.includes(profile.role)) return null;
  const name = [profile.first_name, profile.last_name].filter(Boolean).join(" ") || auth.user.email || "Équipe";
  return { userId: auth.user.id, email: auth.user.email ?? null, role: profile.role, name, supabase };
});

/** Pages admin : redirige si non autorisé. */
export async function requireStaff(roles: AppRole[] = STAFF_ROLES): Promise<StaffSession> {
  const session = await getStaffSession();
  if (!session) redirect("/admin/login");
  if (!roles.includes(session.role)) redirect("/admin/dashboard?refus=1");
  return session;
}

/** Server actions admin : lève une erreur au lieu de rediriger. */
export async function assertStaff(roles: AppRole[] = STAFF_ROLES): Promise<StaffSession> {
  const session = await getStaffSession();
  if (!session || !roles.includes(session.role)) throw new Error("FORBIDDEN");
  return session;
}
