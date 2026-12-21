# Guide du back-office ÉCLAT PARFUMS

Accès : `/admin` (connexion par email et mot de passe ; « Mot de passe oublié » envoie un lien par email).

## Rôles

| Rôle | Peut faire |
|---|---|
| Propriétaire | Tout, dont attribuer les rôles et inviter l'équipe |
| Administrateur | Tout sauf les rôles |
| Manager | Catalogue, stock, commandes (y compris annulation), promotions, contenu |
| Logistique | Voir et faire avancer les commandes, ajuster le stock ; pas d'annulation |

## Langue et affichage

En bas de la barre latérale, l'icône **palette** ouvre : langue (Français, تونسي, العربية, English), mode sombre / clair et couleur du site. Le choix est propre à chaque navigateur. Les textes que vous saisissez (produits, pages, FAQ) restent à rédiger en français.

## Traiter une commande

1. **Commandes** → ouvrir la commande (filtres par statut, gouvernorat, dates, recherche nom / téléphone / référence).
2. Appeler le client, puis **Confirmer** (note interne facultative).
3. **Passer en préparation** → **Expédiée** → **Livrée** (le paiement passe alors à « payé »).
4. Si besoin : **Annuler** (avant expédition), **Échec de livraison** ou **Retour**. Le stock réservé est restitué automatiquement, une seule fois.

La colonne **Flacon** indique la couleur de flacon choisie par le client pour chaque article (une même variante peut apparaître sur deux lignes si deux couleurs ont été commandées).

Le cycle de vie est imposé : on ne peut pas sauter d'étape ni revenir en arrière. Chaque changement est historisé (qui, quand, note).
**Imprimer** produit un bon de commande ; **Export CSV** (liste des commandes) s'ouvre dans Excel.

## Produits

- **Nouveau produit** : nom (le slug se remplit seul), catégorie, ambiance couleur, variantes (volume, prix en DT, stock initial ; le SKU est proposé automatiquement), notes olfactives, SEO.
- Commencer par **Enregistrer le brouillon**, puis ajouter les photos (JPEG, PNG, WebP ou AVIF, 5 Mo max) et **Publier**.
- La publication est refusée tant qu'il manque une variante active avec prix ou une image principale.
- « Illustration temporaire » ajoute un flacon dessiné pour tester ; il est signalé en orange et doit être remplacé par une vraie photo.
- Ne jamais présenter un produit comme authentique ou affilié à une marque tierce : le formulaire refuse ces formulations.
- **Archiver** retire le produit du site sans perdre l'historique des commandes.

## Stock

Page **Stock** : Entrée, Sortie, Retour ou Correction, toujours avec une raison. Le stock ne peut pas devenir négatif. Les commandes réservent le stock automatiquement. Filtre « stock faible » selon le seuil de chaque variante.

## Promotions, livraison, contenu

- **Promotions** : code, pourcentage ou montant fixe, minimum d'achat, dates, limite d'utilisations. Vérifié côté serveur au moment de la commande.
- **Livraison** : par gouvernorat — activé, frais, livraison offerte dès X DT, délai affiché.
- **Contenu** : bloc d'accueil, histoire de la marque, FAQ, textes des pages (à propos, conditions, confidentialité…).
- **Thème** : ambiance couleur de chaque collection.
- **Paramètres** : coordonnées affichées (téléphone, WhatsApp, email, adresse, réseaux sociaux), bandeau d'annonce, bénéfices de l'accueil, équipe et journal d'audit.

## Rapports

Commandes reçues / confirmées / livrées, chiffre d'affaires livré, panier moyen, taux d'annulation, ventes par jour, par produit, par collection et par couleur de flacon, sur 7, 30 ou 90 jours.
