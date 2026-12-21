import { describe, expect, it } from "vitest";
import { DICTIONARIES } from "@/i18n/dictionaries";
import { fmt } from "@/i18n/config";
import { cartItemSchema } from "@/lib/validation";
import { ADMIN_DICTS } from "@/i18n/admin/dicts";
import { translateAdminMsg } from "@/i18n/admin/messages";

/** Chemins de toutes les clés (les tableaux comptent comme une feuille). */
const keys = (o: unknown, prefix = ""): string[] =>
  o && typeof o === "object" && !Array.isArray(o)
    ? Object.entries(o).flatMap(([k, v]) => keys(v, `${prefix}${k}.`))
    : [prefix.slice(0, -1)];

describe("i18n", () => {
  const ref = keys(DICTIONARIES.fr).sort();
  it.each(["en", "ar", "tn"] as const)("%s a exactement les clés du français", (l) => {
    expect(keys(DICTIONARIES[l]).sort()).toEqual(ref);
  });
  it("aucune traduction vide", () => {
    for (const d of Object.values(DICTIONARIES)) expect(JSON.stringify(d)).not.toMatch(/:""/);
  });
  it("fmt remplace les variables et laisse les inconnues", () => {
    expect(fmt("{n} sur {max} {x}", { n: 2, max: 5 })).toBe("2 sur 5 {x}");
  });
  it("couleur de flacon validée", () => {
    const id = "00000000-0000-4000-8000-000000000000";
    expect(cartItemSchema.safeParse({ variant_id: id, quantity: 1, bottle_color: "emerald" }).success).toBe(true);
    expect(cartItemSchema.safeParse({ variant_id: id, quantity: 1, bottle_color: "fuchsia" }).success).toBe(false);
  });

  const adminRef = keys(ADMIN_DICTS.fr).sort();
  it.each(["en", "ar", "tn"] as const)("admin %s a les clés du français", (l) => {
    expect(keys(ADMIN_DICTS[l]).sort()).toEqual(adminRef);
    expect(JSON.stringify(ADMIN_DICTS[l])).not.toMatch(/:""/);
  });
  it("messages des actions admin traduits (texte fixe et variable)", () => {
    expect(translateAdminMsg("Statut mis à jour.", "en")).toBe("Status updated.");
    expect(translateAdminMsg("Stock mis à jour : 12.", "ar")).toBe("تم تحديث المخزون: 12.");
    expect(translateAdminMsg("Statut mis à jour.", "fr")).toBe("Statut mis à jour.");
    expect(translateAdminMsg("Message inconnu", "en")).toBe("Message inconnu");
  });
});
