// Crée (ou promeut) le compte Propriétaire. Usage :
//   node --env-file=.env.local scripts/create-owner.mjs email@domaine.tn "MotDePasseLong"
// Nécessite NEXT_PUBLIC_SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY (jamais commités).
import { createClient } from "@supabase/supabase-js";

const [email, password] = process.argv.slice(2);
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!email || !password || password.length < 10) throw new Error("Usage : create-owner.mjs <email> <mot de passe ≥ 10 caractères>");
if (!url || !key) throw new Error("NEXT_PUBLIC_SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY sont requis.");

const db = createClient(url, key, { auth: { persistSession: false } });
let { data, error } = await db.auth.admin.createUser({ email, password, email_confirm: true });
if (error && /already/i.test(error.message)) {
  const { data: list } = await db.auth.admin.listUsers({ perPage: 1000 });
  data = { user: list.users.find((u) => u.email === email) };
  error = data.user ? null : error;
}
if (error) throw error;
const { error: roleError } = await db.from("profiles").update({ role: "owner" }).eq("id", data.user.id);
if (roleError) throw roleError;
console.log(`Compte propriétaire prêt : ${email}`);
