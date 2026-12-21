import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { createServiceClient } from "@/lib/supabase/service";

/** IP client hachée (jamais stockée en clair). Netlify fournit x-nf-client-connection-ip. */
export async function clientKey(): Promise<string> {
  const h = await headers();
  const ip = h.get("x-nf-client-connection-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? h.get("x-real-ip") ?? "unknown";
  return createHash("sha256").update(`${process.env.RATE_LIMIT_SALT ?? "eclat"}:${ip}`).digest("hex").slice(0, 32);
}

/** Rate limit partagé en base (fonctionne entre instances serverless). */
export async function rateLimit(scope: string, max: number, windowSeconds: number): Promise<boolean> {
  const supabase = createServiceClient();
  const { data, error } = await supabase.rpc("rate_limit_hit", {
    p_key: `${scope}:${await clientKey()}`,
    p_max: max,
    p_window_seconds: windowSeconds,
  });
  if (error) {
    console.error("rate_limit_hit", error.message);
    return true; // Ne bloque pas la vente si le limiteur est indisponible ; la base garde ses propres garde-fous.
  }
  return data === true;
}
