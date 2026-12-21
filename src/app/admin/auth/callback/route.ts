import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

/** Échange le code des liens email Supabase (réinitialisation, invitation) contre une session cookie. */
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const next = request.nextUrl.searchParams.get("next") ?? "";
  // Redirection interne uniquement (pas d'open redirect).
  const target = /^\/admin\/[a-z-]+$/.test(next) ? next : "/admin/dashboard";
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(target === "/admin/reinitialiser" ? `${target}?etape=nouveau` : target, request.url));
  }
  return NextResponse.redirect(new URL("/admin/login?lien=invalide", request.url));
}
