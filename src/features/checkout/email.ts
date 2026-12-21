import "server-only";
import { formatTnd } from "@/lib/money";
import { publicEnv } from "@/lib/env";

export const emailConfigured = () => Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);

/** Email de confirmation via l'API Resend, uniquement si les identifiants sont configurés. */
export async function sendOrderConfirmationEmail(to: string, reference: string, totalTnd: number): Promise<void> {
  if (!emailConfigured()) return;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM,
      to,
      subject: `Votre commande ${reference} — ÉCLAT PARFUMS`,
      text: [
        "Merci pour votre commande !",
        `Référence : ${reference}`,
        `Total à payer à la livraison : ${formatTnd(totalTnd)}`,
        "Notre équipe vous contactera pour confirmer la livraison.",
        `Suivi : ${publicEnv.siteUrl}/suivi-commande`,
      ].join("\n"),
    }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}`);
}
