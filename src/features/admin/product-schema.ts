import { z } from "zod";

const money = z.coerce.number().positive("Prix > 0 requis.").max(99999).multipleOf(0.001, "3 décimales maximum.");
const optText = (max: number) => z.string().trim().max(max).nullable().optional().transform((v) => v || null);

export const variantSchema = z.object({
  id: z.uuid().optional(),
  volume_ml: z.coerce.number().int().positive().max(5000).nullable().optional().transform((v) => v || null),
  sku: z.string().trim().min(2, "SKU requis.").max(40).regex(/^[A-Za-z0-9_-]+$/, "SKU : lettres, chiffres, - et _."),
  price_tnd: money,
  compare_at_price_tnd: money.nullable().optional().transform((v) => v || null),
  low_stock_threshold: z.coerce.number().int().min(0).max(1000).default(3),
  initial_stock: z.coerce.number().int().min(0).max(100000).default(0),
  is_default: z.boolean(),
  is_active: z.boolean(),
});

export const productSchema = z
  .object({
    id: z.uuid().optional(),
    name: z.string().trim().min(2, "Nom requis.").max(120),
    slug: z.string().trim().min(2).max(80).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Slug : minuscules, chiffres et tirets."),
    sku_base: optText(40),
    short_description: optText(240),
    description: optText(5000),
    category_id: z.uuid().nullable(),
    gender: z.enum(["femme", "homme", "mixte"]).nullable(),
    product_type: z.enum(["inspired_profile", "original_creation"]),
    scent_family: optText(60),
    inspiration_profile: optText(300),
    status: z.enum(["draft", "published", "archived"]),
    is_featured: z.boolean(),
    theme: z.enum(["obsidian", "amber", "ivory", "rose"]),
    seo_title: optText(70),
    seo_description: optText(170),
    variants: z.array(variantSchema).min(1, "Au moins une variante.").max(10),
    notes: z.array(z.object({ note_type: z.enum(["top", "heart", "base"]), note_name: z.string().trim().min(1).max(60) })).max(30),
    images: z.array(z.object({ id: z.uuid(), alt_text: z.string().trim().max(200), is_primary: z.boolean() })).max(12),
  })
  .refine((p) => p.variants.filter((v) => v.is_default).length <= 1, { message: "Une seule variante par défaut." })
  .refine((p) => new Set(p.variants.map((v) => v.sku.toUpperCase())).size === p.variants.length, { message: "SKU en double." })
  .refine((p) => p.variants.every((v) => !v.compare_at_price_tnd || v.compare_at_price_tnd > v.price_tnd), { message: "Le prix barré doit être supérieur au prix de vente." })
  // Garde-fou BR-11 : pas d'allégation d'authenticité / d'affiliation dans le profil d'inspiration.
  .refine((p) => !/\b(original|authentique|officiel|contrefa)/i.test(p.inspiration_profile ?? ""), { message: "Profil d'inspiration : décrivez une famille olfactive, sans allégation d'authenticité ou d'affiliation." });

export type ProductInput = z.input<typeof productSchema>;
