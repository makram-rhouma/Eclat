"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { rateLimit } from "@/lib/security";
import { publicEnv } from "@/lib/env";

export type AuthState = { error?: string; info?: string };

const loginSchema = z.object({ email: z.email("Email invalide."), password: z.string().min(6, "Mot de passe requis.") });

export async function signIn(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  if (!(await rateLimit("login", 8, 900))) return { error: "Trop de tentatives. Réessayez dans 15 minutes." };
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  // Message volontairement générique : ne révèle pas si le compte existe.
  if (error) return { error: "Identifiants incorrects." };
  redirect("/admin/dashboard");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

export async function requestPasswordReset(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = z.email().safeParse(formData.get("email"));
  if (!email.success) return { error: "Email invalide." };
  if (!(await rateLimit("reset", 3, 3600))) return { error: "Trop de demandes. Réessayez plus tard." };
  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(email.data, { redirectTo: `${publicEnv.siteUrl}/admin/auth/callback?next=/admin/reinitialiser` });
  return { info: "Si un compte existe pour cet email, un lien de réinitialisation vient d’être envoyé." };
}

export async function updatePassword(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = z
    .object({ password: z.string().min(10, "10 caractères minimum."), confirm: z.string() })
    .refine((d) => d.password === d.confirm, { message: "Les mots de passe ne correspondent pas." })
    .safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { error: "Lien expiré ou invalide. Recommencez la procédure." };
  redirect("/admin/dashboard");
}
