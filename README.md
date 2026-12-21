# ÉCLAT PARFUMS — boutique en ligne

Boutique e-commerce (Tunisie, paiement à la livraison uniquement) + back-office, construite sur **Next.js 16 (App Router) · React 19 · Tailwind CSS 4 · Supabase (Postgres, Auth, Storage)**. Déploiement prévu sur **Netlify**.

> Le catalogue livré par `supabase/seed.sql` est **DEMO** (produits, prix, stocks, frais de livraison, coupon `DEMO10`). Il est marqué comme tel et doit être remplacé avant la mise en ligne — voir `STORE_OWNER_CHECKLIST.md`.

## Architecture

```
src/
  app/(shop)/          Boutique : accueil, /boutique, /collections/[slug], /parfum/[slug], /panier,
                       /commande (+ confirmation), /suivi-commande, pages d'info (/faq, /contact…)
  app/admin/           Back-office : login, réinitialisation, (panel)/dashboard, commandes, produits,
                       stock, clients, catégories, promotions, livraison, contenu, thème, rapports, paramètres
  features/            Server actions (checkout, admin) et panier (localStorage)
  lib/                 Supabase (server / public / service), validation zod, argent (millimes), rapports…
  components/          Storefront, admin, marque (logo, flacon 3D CSS Bottle3D), animations (motion)
  i18n/                Dictionnaires boutique (dictionaries/) et back-office (admin/) : fr, tn (derja), ar, en
  proxy.ts             Protège /admin (session Supabase)
supabase/
  migrations/          Schéma, RLS, fonctions métier (checkout atomique, transitions, stock)
  seed.sql             Données DEMO
  tests/               Tests pgTAP (RLS, checkout, restitution de stock)
scripts/create-owner.mjs   Création du compte Propriétaire
```

Langues, thèmes et couleurs :

- 4 langues : **français** (par défaut), **tounsi / derja** (écriture arabe, RTL), **arabe standard** (RTL), **anglais**. Choix mémorisé dans le cookie `eclat_locale` (pas de préfixe d'URL) ; `<html lang dir>` suit la langue.
- Mode **sombre** (par défaut) / **clair** (`eclat_theme`) et **couleur du site** : or, rose, émeraude, saphir, améthyste (`eclat_accent`). Les couleurs passent par des tokens CSS (`bg`, `fg`, `surface`, `gold`, `amber`…) dans `src/app/globals.css`.
- Le même sélecteur (icône palette) existe dans l'en-tête de la boutique et en bas de la barre latérale admin.
- Les contenus saisis dans l'admin (produits, pages, FAQ) restent **en français** ; dans les autres langues ils sont affichés avec une mention « contenu en français ». Les libellés de l'interface sont traduits.
- Les server actions répondent par des **codes** (boutique) ou en français (admin, traduit à l'affichage par `src/i18n/admin/messages.ts`). Ajouter une clé : la mettre dans `fr.ts` puis dans les 3 autres fichiers — `npm test` vérifie que les clés sont identiques.
- **Couleur du flacon** : le client choisit la teinte (obsidienne, ambre, ivoire, rose, émeraude, saphir) sur la fiche produit ; elle est enregistrée sur chaque ligne de commande (`order_items.bottle_color`, migration `20261222000003_bottle_color.sql`), visible dans le détail de commande et les rapports admin. Stock et prix restent par variante.
- Pas de photos externes : les produits sans photo affichent un flacon 3D généré en CSS, à la couleur choisie.

Principes de sécurité :

- **RLS sur toutes les tables**, droits par défaut révoqués, droits par colonne (le stock ne se modifie que via `adjust_stock`, le rôle d'un profil seulement par le Propriétaire).
- **Le checkout passe par `place_guest_order`** (fonction SQL appelable uniquement par le serveur) : prix, remises, frais et stock sont recalculés et verrouillés en base. Le navigateur n'envoie que des identifiants de variantes et des quantités. Clé d'idempotence : un double clic ne crée qu'une commande.
- Annulation / échec / retour : le stock est restitué **une seule fois** (horodatage + index unique).
- La clé `SUPABASE_SERVICE_ROLE_KEY` reste côté serveur (`server-only`) ; jamais de variable `NEXT_PUBLIC_*` secrète.
- Limitation de débit en base (connexion admin, commandes, suivi, newsletter) ; en-têtes de sécurité dans `next.config.ts`.
- Rôles : `owner` (Propriétaire), `admin`, `manager`, `fulfillment` (Logistique), `customer`.

## Prérequis

- Node.js ≥ 20.9 (22 recommandé)
- Docker Desktop (pour Supabase en local)

## Démarrage local

```powershell
npm install
npx supabase start            # lance Postgres/Auth/Storage, applique migrations + seed
Copy-Item .env.example .env.local
```

Renseigner `.env.local` avec les valeurs affichées par `npx supabase status` (`API_URL`, `PUBLISHABLE_KEY`, `SECRET_KEY` → `SUPABASE_SERVICE_ROLE_KEY`), puis :

```powershell
node --env-file=.env.local scripts/create-owner.mjs vous@domaine.tn "MotDePasseLongEtUnique"
npm run dev
```

Boutique : http://localhost:3000 — Back-office : http://localhost:3000/admin

Emails locaux (réinitialisation, invitations) : http://127.0.0.1:54324 (Mailpit).

## Variables d'environnement

| Variable | Rôle |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL du projet Supabase |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Clé publique (lecture catalogue, session) |
| `SUPABASE_SERVICE_ROLE_KEY` | **Secrète**, serveur uniquement (checkout, invitations) |
| `NEXT_PUBLIC_SITE_URL` | URL publique (SEO, liens d'email) |
| `WHATSAPP_NUMBER` | Optionnel, format `216XXXXXXXX` ; prioritaire sur le réglage admin |
| `RESEND_API_KEY`, `EMAIL_FROM` | Optionnels : email de confirmation de commande |
| `RATE_LIMIT_SALT` | Chaîne aléatoire, sert à hacher les IP pour la limitation de débit |

## Scripts

| Commande | Effet |
|---|---|
| `npm run dev` / `build` / `start` | Développement / build de production / serveur |
| `npm run lint`, `npm run typecheck` | ESLint, TypeScript |
| `npm test` | Tests unitaires (Vitest) |
| `npm run test:db` | Tests base de données pgTAP (Supabase local requis) |
| `npm run db:reset` | Réapplique migrations + seed en local (**efface les données locales**) |
| `npm run types:db` | Régénère `src/types/database.ts` |

## Mise en production (à faire avec votre accord, rien n'a été déployé)

1. **Supabase** : créer le projet, puis `npx supabase link --project-ref <ref>` et `npx supabase db push` (migrations seulement — **ne pas** pousser `seed.sql`).
2. Supabase → Authentication → URL configuration : *Site URL* = votre domaine ; *Redirect URLs* : `https://<domaine>/admin/auth/callback`. Laisser les inscriptions publiques désactivées.
3. Créer le compte Propriétaire avec `scripts/create-owner.mjs` (variables du projet de production dans un fichier `.env` local non commité).
4. **Netlify** : importer le dépôt (build et Node 22 sont définis dans `netlify.toml`), renseigner les variables d'environnement ci-dessus (la clé service role en variable secrète).
5. Suivre `STORE_OWNER_CHECKLIST.md` avant d'ouvrir la boutique.

## Hors périmètre de cette version

Espace client `/compte` (V1.1), envoi du formulaire de contact, dépôt et modération des avis depuis l'interface, outil d'analytics avec consentement, conversion/redimensionnement des images à l'upload. L'enregistrement d'un produit dans l'admin se fait en plusieurs étapes (non transactionnel) : en cas d'échec au milieu, le produit reste en brouillon.
