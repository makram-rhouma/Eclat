import "server-only";
import { cache } from "react";
import { createPublicClient } from "@/lib/supabase/public";

export type StoreSettings = {
  name: string;
  tagline: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  hours: string;
  instagram: string;
  facebook: string;
  tiktok: string;
};
export type Announcement = { enabled: boolean; text: string };
export type Benefits = { enabled: boolean; items: string[] };

const DEFAULT_STORE: StoreSettings = {
  name: "ÉCLAT PARFUMS",
  tagline: "Plus qu’un parfum… une émotion ♡",
  phone: "",
  whatsapp: "",
  email: "",
  address: "",
  hours: "",
  instagram: "",
  facebook: "",
  tiktok: "",
};

export const getPublicSettings = cache(async () => {
  const supabase = createPublicClient();
  const { data } = await supabase.from("site_settings").select("key, value_json").eq("is_public", true);
  const get = (k: string) => data?.find((r) => r.key === k)?.value_json as Record<string, unknown> | undefined;
  const store = { ...DEFAULT_STORE, ...(get("store") as Partial<StoreSettings> | undefined) };
  // Variable d'environnement prioritaire si définie (configuration de déploiement).
  store.whatsapp = (process.env.WHATSAPP_NUMBER || store.whatsapp || "").replace(/\D/g, "");
  return {
    store,
    announcement: { enabled: false, text: "", ...(get("announcement") as Partial<Announcement> | undefined) } as Announcement,
    benefits: { enabled: false, items: [], ...(get("benefits") as Partial<Benefits> | undefined) } as Benefits,
  };
});

export const getContentBlocks = cache(async (key: string) => {
  const supabase = createPublicClient();
  const { data } = await supabase
    .from("content_blocks")
    .select("id, block_key, title, body, image_path, cta_label, cta_url")
    .eq("block_key", key)
    .eq("is_active", true)
    .order("sort_order");
  return data ?? [];
});

export function whatsappLink(number: string, message: string): string | null {
  return number ? `https://wa.me/${number}?text=${encodeURIComponent(message)}` : null;
}
