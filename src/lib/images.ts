import { publicEnv } from "@/lib/env";

export const MEDIA_BUCKET = "product-media";
export const PRODUCT_THEMES = ["obsidian", "amber", "ivory", "rose"] as const;
export type ProductTheme = (typeof PRODUCT_THEMES)[number];

/** "placeholder:<theme>" = illustration locale temporaire (pas encore de vraie photo). */
export function placeholderTheme(path: string | null | undefined): ProductTheme | null {
  if (!path?.startsWith("placeholder:")) return null;
  const t = path.slice("placeholder:".length) as ProductTheme;
  return PRODUCT_THEMES.includes(t) ? t : "obsidian";
}

export function mediaUrl(path: string): string {
  return `${publicEnv.supabaseUrl}/storage/v1/object/public/${MEDIA_BUCKET}/${path.split("/").map(encodeURIComponent).join("/")}`;
}

export const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

/** Vérifie les octets magiques : le type MIME annoncé par le navigateur ne suffit pas. */
export function sniffImageType(bytes: Uint8Array): string | null {
  const b = (i: number) => bytes[i] ?? -1;
  if (b(0) === 0xff && b(1) === 0xd8 && b(2) === 0xff) return "image/jpeg";
  if (b(0) === 0x89 && b(1) === 0x50 && b(2) === 0x4e && b(3) === 0x47) return "image/png";
  const ascii = (from: number, to: number) => String.fromCharCode(...bytes.slice(from, to));
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "image/webp";
  if (ascii(4, 8) === "ftyp" && ["avif", "avis"].includes(ascii(8, 12))) return "image/avif";
  return null;
}
