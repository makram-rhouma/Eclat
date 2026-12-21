import type { Database } from "@/types/database";

export type OrderStatus = Database["public"]["Enums"]["order_status"];
export type AppRole = Database["public"]["Enums"]["app_role"];

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "Reçue — en attente",
  confirmed: "Confirmée",
  preparing: "En préparation",
  shipped: "Expédiée",
  delivered: "Livrée",
  cancelled: "Annulée",
  failed_delivery: "Échec de livraison",
  returned: "Retournée",
};

export const ORDER_ACTION_LABEL: Record<OrderStatus, string> = {
  pending: "Remettre en attente",
  confirmed: "Confirmer",
  preparing: "Passer en préparation",
  shipped: "Marquer expédiée",
  delivered: "Marquer livrée",
  cancelled: "Annuler la commande",
  failed_delivery: "Échec de livraison",
  returned: "Enregistrer le retour",
};

// Miroir de public.allowed_order_transitions (SQL = autorité ; un test pgTAP vérifie la cohérence).
export const ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["preparing", "cancelled"],
  preparing: ["shipped", "cancelled"],
  shipped: ["delivered", "failed_delivery", "returned"],
  delivered: ["returned"],
  failed_delivery: ["returned"],
  cancelled: [],
  returned: [],
};

export const RESTOCKING_STATUSES: OrderStatus[] = ["cancelled", "failed_delivery", "returned"];
export const CANCEL_ROLES: AppRole[] = ["owner", "admin", "manager"];

export function allowedTransitions(status: OrderStatus, role: AppRole): OrderStatus[] {
  return ORDER_TRANSITIONS[status].filter((s) => s !== "cancelled" || CANCEL_ROLES.includes(role));
}

/** Étapes affichées au client dans la frise de suivi. */
export const TRACKING_STEPS: OrderStatus[] = ["pending", "confirmed", "preparing", "shipped", "delivered"];

export const ROLE_LABEL: Record<AppRole, string> = {
  owner: "Propriétaire",
  admin: "Administrateur",
  manager: "Manager",
  fulfillment: "Logistique",
  customer: "Client",
};

// Codes d'erreur levés par les fonctions SQL → messages clients.
const ERROR_MESSAGES: Record<string, string> = {
  INSUFFICIENT_STOCK: "Stock insuffisant pour un ou plusieurs articles. Ajustez les quantités puis réessayez.",
  PRODUCT_UNAVAILABLE: "Un article de votre panier n'est plus disponible.",
  COUPON_INVALID: "Ce code promo n'existe pas ou n'est plus actif.",
  COUPON_NOT_STARTED: "Ce code promo n'est pas encore valable.",
  COUPON_EXPIRED: "Ce code promo a expiré.",
  COUPON_EXHAUSTED: "Ce code promo a atteint sa limite d'utilisation.",
  COUPON_MINIMUM: "Le montant minimum pour ce code promo n'est pas atteint.",
  SHIPPING_ZONE_REQUIRED: "Choisissez votre gouvernorat pour calculer la livraison.",
  SHIPPING_ZONE_UNAVAILABLE: "La livraison n'est pas encore disponible pour ce gouvernorat.",
  TOO_MANY_ORDERS: "Plusieurs commandes viennent d'être passées avec ce numéro. Patientez quelques minutes ou contactez-nous.",
  INVALID_PHONE: "Numéro de téléphone invalide.",
  INVALID_NAME: "Nom invalide.",
  INVALID_ADDRESS: "Adresse trop courte.",
  EMPTY_CART: "Votre panier est vide.",
  TOO_MANY_LINES: "Votre panier contient trop d'articles différents.",
  INVALID_QUANTITY: "Quantité invalide (1 à 20 par article).",
  INVALID_TRANSITION: "Ce changement de statut n'est pas autorisé depuis le statut actuel.",
  FORBIDDEN: "Vous n'avez pas les droits pour cette action.",
  REASON_REQUIRED: "Indiquez une raison (3 caractères minimum).",
  NEGATIVE_STOCK: "Le stock ne peut pas devenir négatif.",
  INVALID_DELTA: "La variation de stock doit être différente de zéro.",
  PRODUCT_INCOMPLETE_VARIANT: "Publication impossible : ajoutez au moins une variante active avec un prix.",
  PRODUCT_INCOMPLETE_IMAGE: "Publication impossible : ajoutez une image principale.",
  CANNOT_CHANGE_OWN_ROLE: "Vous ne pouvez pas modifier votre propre rôle.",
  USER_NOT_FOUND: "Utilisateur introuvable.",
};

/** Code connu contenu dans un message d'erreur SQL (traduit côté boutique via t.errors). */
export function errorCode(message: string | undefined | null): string | undefined {
  return message ? Object.keys(ERROR_MESSAGES).find((k) => message.includes(k)) : undefined;
}

export function errorMessage(code: string | undefined | null, fallback = "Une erreur est survenue. Réessayez dans un instant."): string {
  if (!code) return fallback;
  const key = Object.keys(ERROR_MESSAGES).find((k) => code.includes(k));
  if (key) return ERROR_MESSAGES[key]!;
  if (code.includes("duplicate key")) return "Cette valeur existe déjà (slug, SKU ou code en double).";
  if (code.includes("violates foreign key")) return "Élément utilisé ailleurs (commande, produit) : archivez-le plutôt que de le supprimer.";
  return fallback;
}
