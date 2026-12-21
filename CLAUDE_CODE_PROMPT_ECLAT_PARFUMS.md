# MASTER PROMPT - CONSTRUCTION COMPLETE D’ÉCLAT PARFUMS

> **À utiliser dans Claude Code à la racine du dépôt.** Avant de lancer le prompt, placer le cahier des charges et le dossier `assets/` dans le workspace.

## 0. Rôle et mission

Agis comme un **staff-level full-stack engineer, e-commerce architect, product designer UX/UI, motion designer et spécialiste Supabase/Netlify**. Tu dois construire une application e-commerce complète, réellement fonctionnelle, prête à être testée puis déployée sur Netlify, pour la marque tunisienne **ÉCLAT PARFUMS**.

Ne livre pas une simple maquette ou un template générique. Construis les vrais parcours client et administrateur, connectés à Supabase, avec migrations, sécurité RLS, gestion du stock, commandes et tests.

Lis d’abord `CAHIER_DES_CHARGES_ECLAT_PARFUMS.md` (version texte complète, facile à parcourir), puis consulte `CAHIER_DES_CHARGES_ECLAT_PARFUMS.docx` pour la mise en page et les images de référence. Ces deux documents sont la référence fonctionnelle et visuelle principale. Étudie également :
- `assets/ECLAT_LOGO.svg` : logo vectoriel principal.
- `assets/ECLAT_LOGO_TRANSPARENT.png` et `assets/ECLAT_LOGO_DARK.png` : exports du logo.
- `assets/ECLAT_FAVICON.png` : icône.
- `assets/ECLAT_MOODBOARD.png` : moodboard / direction artistique.
- `assets/VIDEO_REFERENCE_CONTACT_SHEET.jpg` : captures extraites de la vidéo de référence.
- `assets/ECLAT_LOGO_CONCEPT_AI.png` : proposition graphique exploratoire uniquement.

Si un fichier n'existe pas à cet emplacement, cherche-le dans le workspace et indique clairement ce qui manque. N'invente pas de contenu produit définitif à partir du moodboard.

## 1. Contexte business confirmé

- Marque : **ÉCLAT PARFUMS**.
- Signature : **« Plus qu’un parfum… une émotion ♡ »**.
- Activité : parfums inspirés de grandes familles/fragrances + créations personnelles indépendantes.
- Marché : Tunisie, livraison dans tout le pays.
- Prix communiqués : environ 15 à 30 DT, à enregistrer par produit/variante selon le vrai prix.
- Stock : la boutique physique a déjà du stock ; les quantités exactes seront importées/saisies par l'administrateur.
- Budget initial : inférieur à 500 DT, hors stock et temps de développement.
- Paiement du MVP : paiement à la livraison (COD). Ne pas intégrer Stripe ou un paiement en ligne inventé. Préparer une architecture extensible pour un prestataire local plus tard, mais masquer toute méthode non configurée.
- Hébergement demandé : **Netlify**.
- Base de données/backend demandé : **Supabase**.
- Objectif business à long terme : 50 commandes livrées/jour. C'est un objectif de croissance, pas une garantie.
- Langue du storefront au lancement : français. Préparer l'architecture pour une future langue arabe RTL, mais ne pas créer de traductions fictives.
- Pas de domaine confirmé, pas de téléphone/WhatsApp ni de frais de livraison confirmés : mettre ces valeurs en paramètres configurables, ne jamais inventer de valeur réelle.

## 2. Référence vidéo - direction à reprendre

La vidéo d'environ 68 secondes présente une interface e-commerce de mode. Ne copie pas les vêtements ni la marque visibles ; reprends les principes UX/UI :

1. **Admin sombre** : fond charcoal, sidebar gauche, navigation claire, cartes KPI, graphiques simples, commandes récentes.
2. **Éditeur de produit** : formulaire découpé en sections, états de publication, zones de prix et stock, sélecteurs de thème, aperçu produit vivant sur la droite.
3. **Storefront éditorial** : grande typographie, navigation réduite, visuels de produits très grands, arrière-plans de collection marqués, cartes produits épurées.
4. **Fiche produit** : visuel principal dominant à gauche, informations et CTA à droite, espace négatif et contraste fort.
5. **Responsive** : adapter les blocs à mobile sans rapetisser simplement la version desktop.

L'univers ÉCLAT doit devenir plus sensoriel et parfumé : noir profond, champagne gold, ivoire, beige sable, ambre et photographie de flacons. L'admin conserve un style sombre ; le storefront alterne une esthétique éditoriale sombre dans les campagnes et une surface claire/ivoire pour les catalogues et le checkout.

## 3. Stack à utiliser

Vérifie les versions stables actuellement compatibles au moment du développement, sans inventer une version. Préférence :

- Next.js App Router + React + TypeScript strict.
- Tailwind CSS.
- Composants accessibles de type shadcn/ui (ou composants maison cohérents si le repo utilise déjà une librairie).
- Framer Motion pour animations et micro-interactions.
- Supabase PostgreSQL, Supabase Auth, Supabase Storage.
- `@supabase/ssr` pour les sessions Next.js en cookies, en suivant la documentation officielle actuelle ; vérifie les éventuelles évolutions de son API avant usage.
- Zod pour validation des formulaires et des données entrantes.
- React Hook Form si cela simplifie les formulaires longs.
- Recharts pour les graphiques admin si nécessaire.
- Playwright pour les tests e2e.
- Vitest (ou l'outil déjà en place) pour tests unitaires.
- Déploiement Netlify avec l'adaptateur officiel/maintenu compatible Next.js (OpenNext / intégration automatique actuelle). Ne force pas une ancienne configuration.

Si le dépôt existant utilise déjà une stack compatible et bien structurée, inspecte-la et propose une migration minimale plutôt que de tout réécrire sans raison. Si le dépôt est vide, initialise cette stack.

## 4. Direction artistique détaillée

### 4.1 Identité

- Nom : ÉCLAT PARFUMS.
- Signature : « Plus qu’un parfum… une émotion ♡ ».
- Logo : utiliser `assets/ECLAT_LOGO.svg`, conserver les accents et les proportions. Créer les versions adaptées pour header sombre, header clair, footer, favicon et écran de login admin.
- Ne pas réécrire le logo avec une police système si l'asset est disponible.

### 4.2 Palette

Créer des design tokens centralisés :

```css
--eclat-obsidian: #0B0A09;
--eclat-charcoal: #171513;
--eclat-gold: #D4AF37;
--eclat-gold-soft: #E8CF9A;
--eclat-ivory: #F7F4EF;
--eclat-sand: #E8D8C5;
--eclat-amber: #9B5E2E;
--eclat-text: #24211E;
--eclat-muted: #746E67;
--eclat-border: #DED5C9;
```

### 4.3 Typographie

- Titres éditoriaux : Cormorant Garamond ou Playfair Display (fallback Georgia).
- UI / corps : Manrope ou Inter (fallback Arial/sans-serif).
- Grands titres avec hiérarchie claire ; ne pas utiliser des textes trop fins sur image.

### 4.4 Style visuel

- Luxe contemporain, minimaliste, chaleureux, photographique, jamais surchargé.
- Beaucoup d'espace négatif et de grandes images de flacons.
- Bordures très fines, séparateurs élégants, ombres douces et contrôlées.
- Boutons CTA contrastés avec état hover/focus/disabled.
- Ne pas transformer chaque section en carte arrondie. Limiter les rayons à 4-12 px selon composant.
- Les photos d'images de catalogue doivent être propres et cohérentes ; ne jamais laisser un placeholder brisé en production. Créer des placeholders locaux de bonne qualité si les vraies photos ne sont pas encore disponibles, clairement identifiés comme temporaires dans l'admin.

## 5. Motion design - qualité demandée

Le rendu doit paraître vivant et haut de gamme, comme une présentation de marque vidéo, tout en restant rapide :

- Hero : image de flacon avec léger zoom/parallaxe et entrée du texte en fade/slide.
- Scroll reveal : sections qui apparaissent avec un mouvement vertical subtil et un léger stagger.
- Cards produits : zoom image discret, deuxième image au hover si disponible, élévation de 2-4px maximum.
- Changement de collection : transition douce de fond, titre et visuels.
- Page produit : galerie avec transitions douces ; option de zoom accessible.
- Add-to-cart : feedback immédiat, badge panier animé et cart drawer latéral.
- Header sticky qui se compacte légèrement au scroll.
- Admin : transitions rapides, skeleton/loading states, preview live sans rechargement.
- Durées de référence : 150-250ms pour interactions, 300-500ms pour transitions de section, 600-900ms pour apparition hero.
- Privilégier transform/opacity ; éviter les animations qui déclenchent du layout/reflow.
- Pas de son automatique. Toute vidéo hero est muette par défaut, dispose d'un poster, d'un bouton pause et d'un fallback image.
- Respecter `prefers-reduced-motion` : désactiver parallaxe, grands déplacements et reveal non essentiels.
- Mobile : réduire ou désactiver les effets coûteux, ne pas activer les hover-only interactions.

## 6. Storefront - pages et fonctionnalités

Implémente les pages suivantes avec UI réelle et responsive :

1. `/` : home éditoriale.
2. `/boutique` : listing complet, recherche, filtres et tri.
3. `/collections/femme`.
4. `/collections/homme`.
5. `/collections/mixte`.
6. `/collections/coffrets`.
7. `/parfum/[slug]` : fiche produit dynamique.
8. `/panier`.
9. `/commande` : checkout invité.
10. `/commande/confirmation/[reference]`.
11. `/suivi-commande`.
12. `/a-propos`.
13. `/contact`.
14. `/faq`.
15. `/livraison-retours`.
16. `/confidentialite`.
17. `/conditions-generales`.
18. `/compte` : V1.1, connexion facultative / historique client si le temps et le modèle de sécurité le permettent.

### 6.1 Accueil

Ordre recommandé :

- Announcement strip, activable/désactivable depuis admin.
- Header avec logo, navigation, recherche, compte et panier.
- Hero immersif : « Laissez votre parfum raconter votre histoire. » / texte court / CTA « Découvrir la collection ».
- Catégories visuelles : Femme, Homme, Mixte, Coffrets.
- Best-sellers dynamiques issus de Supabase.
- Bloc marque / créations personnelles.
- Bloc « choisir selon votre famille olfactive ».
- Bande de bénéfices : livraison partout en Tunisie, paiement à la livraison, service client, emballage soigné (ne publier que si vrai).
- Avis clients uniquement si authentiques et modérés.
- Instagram/social gallery si configuré ; ne simule pas une API Instagram.
- Newsletter facultative avec consentement.
- Footer complet : contact, réseaux, pages légales.

### 6.2 Listing / recherche

- Recherche par nom, description, famille et notes.
- Filtres : Femme/Homme/Mixte, famille olfactive, prix min/max, disponibilité et volume si ces champs existent.
- Tri : nouveautés, prix croissant, prix décroissant ; popularité uniquement si métrique réellement définie.
- Filtres conservés dans l'URL.
- Empty state, error state, skeleton, retry.
- Pagination ou chargement progressif accessible.

### 6.3 Product card

Affiche image, nom, famille/genre, volume, prix DT, prix barré si promotion réelle, badge nouveauté/best-seller si data vraie, stock indisponible, ajout rapide au panier. Toutes les actions doivent fonctionner.

### 6.4 Détail produit

- Galerie principale + miniatures.
- Nom, description courte, prix, variante/volume, disponibilité.
- Quantité, bouton principal « Ajouter au panier ».
- Bouton WhatsApp secondaire uniquement si numéro configuré.
- Famille olfactive et notes tête/cœur/fond seulement si données vérifiées.
- Description longue, conseils d'usage si approuvés par le propriétaire.
- Produits similaires.
- Mention claire : création ÉCLAT ou inspiration olfactive indépendante.
- Ne jamais afficher un nom/logo de marque tierce comme si le produit était authentique ou affilié.

### 6.5 Panier

- Modifier quantité, supprimer article, vider le panier avec confirmation.
- Afficher sous-total, remise, frais de livraison (estimés si zone non encore saisie), total.
- Appliquer/supprimer un coupon avec validation serveur.
- Panier persistant localement de manière raisonnable.
- Drawer panier possible sur desktop et page panier complète sur mobile.

### 6.6 Checkout invité COD

Aucun compte obligatoire. Champs :
- Nom et prénom (requis).
- Téléphone (requis, validation tunisienne configurable).
- Email (facultatif).
- Gouvernorat (sélection d'une liste configurée des gouvernorats tunisiens).
- Délégation (facultative ou dépendante de la donnée disponible).
- Adresse détaillée (requise).
- Repère / note au livreur (facultatif).
- Note commande (facultatif).
- Mode de paiement COD uniquement au MVP.
- Case de confirmation des informations/conditions adaptée au droit applicable.

Le total, les frais, les prix, les remises et le stock doivent être revalidés sur le serveur depuis la base de données. Ne jamais accepter les prix envoyés par le navigateur comme source de vérité. Protéger le checkout contre spam/répétition (rate limit, validation stricte et clé d'idempotence).

### 6.7 Suivi de commande

Permettre de saisir référence et téléphone pour afficher un statut limité et les événements non sensibles. Vérifier côté serveur, rate-limit, ne pas exposer les adresses, les informations d'un autre client, ou les détails personnels. Prévoir les statuts : reçue/en attente, confirmée, en préparation, expédiée, livrée, annulée, échec livraison, retournée.

## 7. Admin - application complète

Routes sous `/admin`. Elles doivent être protégées server-side, pas seulement masquées dans le menu.

### 7.1 Rôles

- `owner`: contrôle complet, gestion utilisateurs/rôles/settings.
- `admin`: opérations complètes sauf actions propriétaires sensibles si besoin.
- `manager`: produits, stock, commandes, clients, promotions et rapports selon permissions.
- `fulfillment`: commandes, préparation, expédition et stock limité.
- `customer`: aucun accès admin.

Le rôle doit provenir d'une source serveur fiable dans Supabase (profil/rôle protégé). Ne jamais faire confiance à un role envoyé depuis le navigateur ou à un metadata que l'utilisateur peut modifier.

### 7.2 Écran de login

- Écran charcoal/noir avec logo or.
- Email + mot de passe, visibilité mot de passe, erreurs accessibles.
- Pas de lien « créer un compte admin » public.
- Mot de passe oublié via flux Supabase configuré.
- Session en cookies selon les patterns Supabase SSR officiels.

### 7.3 Dashboard

- Sidebar gauche : Tableau de bord, Commandes, Produits, Stock, Clients, Catégories, Promotions, Contenu, Rapports, Paramètres.
- Header : recherche globale facultative, période, profil et déconnexion.
- KPI : commandes du jour, commandes à traiter, CA des commandes livrées, stock faible.
- Graphique des ventes par jour.
- Dernières commandes : référence, client, ville, total, statut, heure.
- Top produits et alertes stock.
- Les montants affichés doivent être calculés depuis les données réelles, pas des chiffres hardcodés.

### 7.4 Produits

- Liste/tableau avec recherche, filtres statut/catégorie/stock, tri et pagination.
- Création/édition avec les blocs :
  - identité : nom, slug auto-éditable, SKU, statut ;
  - description courte et longue ;
  - catégorie, genre, type (inspiration / création ÉCLAT), famille olfactive ;
  - inspiration_profile descriptive générique, jamais claim d'authenticité/affiliation ;
  - variantes : volume ml, SKU, prix DT (numeric précis), prix promotionnel, stock, seuil bas ;
  - notes : tête, cœur, fond ;
  - galerie photo : upload multiple, ordre, photo principale, alt text ;
  - SEO title / description ;
  - featured / visibilité.
- Aperçu live à droite sur desktop, panneau repliable sur mobile, comme dans la vidéo.
- Thèmes/swatches : Obsidian, Amber, Ivory, Rose (personnalisables dans le design tokens/configuration).
- Sauvegarde brouillon, publier, archiver. Ne pas supprimer les données produit déjà utilisées dans des commandes historiques.

### 7.5 Commandes

- Liste filtrable par statut, date, référence, gouvernorat, téléphone.
- Détail avec snapshot des articles, prix, frais, total, client, historique.
- Actions : confirmer, passer en préparation, expédier, marquer livrée, annuler, échec livraison, retour.
- Chaque changement ajoute une ligne dans `order_status_history` et un log d'audit.
- Restitution stock idempotente pour les statuts qui libèrent les réservations.
- Export CSV filtré ; protéger les données personnelles et limiter l'export aux rôles autorisés.

### 7.6 Stock

- Quantité par variante, seuil bas, mouvements entrants/sortants/réservations/retours/corrections.
- Toute correction manuelle exige une raison.
- Alertes produits en rupture et stock faible.
- Pas de double décrémentation ni de restauration double.

### 7.7 Autres modules admin

- Clients : historique commandes, coordonnées restreintes par rôle.
- Catégories/collections : Femme, Homme, Mixte, Coffrets, tri, visuel, activation.
- Promotions : pourcentage/montant fixe, dates, minimum panier, limite d'utilisation, produits/catégories si utile.
- Livraison : frais par gouvernorat/zone, seuil livraison gratuite, texte délai et règles actives.
- Contenu : hero, image/vidéo poster, CTA, textes, FAQ, annonces.
- Thème : logo, favicon, palette de sections et couleurs d'ambiance, prévisualisation.
- Rapports : commandes reçues/confirmées/livrées, taux d'annulation, panier moyen, ventes par produit/collection, période.
- Paramètres : nom, téléphone, WhatsApp, adresse, email, réseaux, horaires et préférences.

## 8. Supabase - modèle de données et migrations

Crée des migrations SQL versionnées sous `supabase/migrations/`. Ne compte pas sur des changements manuels non documentés dans Dashboard.

Tables minimum recommandées :

1. `profiles`: `id` FK `auth.users`, `first_name`, `last_name`, `phone`, `role`, `avatar_url`, timestamps.
2. `categories`: `id`, `name`, `slug`, `gender`, `description`, `image_path`, `sort_order`, `is_active`.
3. `products`: `id`, `name`, `slug`, `sku_base`, `short_description`, `description`, `category_id`, `gender`, `product_type`, `scent_family`, `inspiration_profile`, `status`, `is_featured`, `seo_title`, `seo_description`.
4. `product_variants`: `id`, `product_id`, `volume_ml`, `sku`, `price_tnd numeric(10,3)`, `compare_at_price_tnd numeric(10,3)`, `stock_qty`, `low_stock_threshold`, `is_default`, `is_active`.
5. `product_images`: `id`, `product_id`, `storage_path`, `alt_text`, `sort_order`, `is_primary`.
6. `product_notes`: `id`, `product_id`, `note_type` (`top`,`heart`,`base`), `note_name`, `sort_order`.
7. `orders`: `id`, unique `order_number`, nullable `customer_id`, customer contact snapshot, governorate, delegation, address snapshot, `subtotal_tnd`, `shipping_fee_tnd`, `discount_tnd`, `total_tnd`, payment method/status, order status, note, timestamps.
8. `order_items`: order FK, nullable product/variant FK, snapshots of product name/SKU/volume, unit price, quantity, line total.
9. `order_status_history`: order, old/new status, note, actor, timestamp.
10. `stock_movements`: variant, order optional, movement type, quantity delta, reason, actor, timestamp.
11. `shipping_zones`: governorate, optional delegation, fee, free-from amount, ETA text, active.
12. `coupons`: unique code, type, value, min amount, starts/ends, usage limit/count, active.
13. `coupon_redemptions`: coupon, order, phone or customer id, applied discount.
14. `site_settings`: key + JSON value.
15. `content_blocks`: key, title, body, image path, CTA, active, sort order.
16. `reviews`: product, optional verified order, display name, rating, body, moderation status.
17. `newsletter_subscribers`: email, consent timestamp, status.
18. `audit_logs`: actor, action, entity, entity id, before/after JSON, timestamp.

Use enums or CHECK constraints pour statuts et valeurs autorisées. Add FK/indexes/unique constraints. Index search fields and order filters. Preserve order-item snapshots so old orders remain accurate even if a product changes.

Monetary values must remain precise (numeric or integer millimes). Do not use JavaScript floating-point math as the only authority for totals.

### 8.1 Atomic checkout / stock

Implement a server-only checkout service:

1. Parse request with Zod and normalize phone/address data.
2. Apply rate limit and idempotency guard.
3. Re-fetch all product variants, publication state, active flag, prices and stock from Supabase.
4. Validate coupon and shipping zone server-side.
5. Call a transactional Postgres function (or an equally safe server transaction) that locks the relevant stock rows, confirms availability, reserves/decrements each variant once, computes totals and inserts order + order items + stock movements.
6. Return only order reference and non-sensitive confirmation data.
7. If cancelled/failed/returned according to business rule, restore stock once using a transaction and unique/idempotent movement key.

Never rely on a sequence of browser calls to create an order and decrement stock separately. Avoid race conditions for the last item.

### 8.2 RLS and grants

Enable Row Level Security on every exposed table and define explicit grants/policies. Recommended baseline:

- Public anon: SELECT only active/published categories, products, active variants and public product images/content.
- No direct anonymous SELECT/INSERT/UPDATE/DELETE on orders, order_items, profiles, customer data, stock movements, coupons internals, audit logs.
- Guest order creation only through server route + service-side transactional function; do not open a public insert policy on orders.
- Customer: only their own profile and their own orders if authenticated and linked; never read someone else's rows.
- Admin/staff: role/permission based policies verified through trusted profile or claims; only necessary tables/actions.
- Storage: public read for product-media; upload/update/delete restricted to authorized staff. Private files in private bucket if required.
- Secret/service role key only on server, never `NEXT_PUBLIC_`, never in client bundles, source control or logs.
- Set minimal table grants; policies alone do not replace grants.
- Create pgTAP / `supabase test db` tests proving allow/deny behavior for anon, customer and each admin role.

Be careful with policy recursion. If using a helper `is_staff()`, implement and test it safely (security definer only if appropriate, fixed search_path, no unsafe dynamic SQL, restricted execute).

## 9. Auth et comptes

- Supabase Auth for admin and optional customer accounts.
- Admin signup disabled publicly. Bootstrap the first owner through a documented secure invite/manual admin process, not a public role picker.
- Use cookies with `@supabase/ssr`, verify session/user on server routes and server components as appropriate.
- Protect `/admin/**` both in server rendering and in every server mutation/route handler.
- Customer account can remain optional for MVP; guest checkout must work.
- If customer account is implemented, show only their own order history and profile fields.

## 10. Storage et photos

- Storage bucket `product-media` (public read, staff write) with normalized folders, e.g. `products/{productId}/{uuid}.webp`, `categories/`, `site/`.
- Upload validation: MIME type, file size, image dimensions, safe extension. Convert/optimize when possible.
- Store path, alt text and order in `product_images`; do not depend on permanently copied external image URLs.
- Use Next image optimization or a safe compatible image loader. Provide fallbacks for missing images.

## 11. Notifications et intégrations

MVP:
- WhatsApp click-to-chat with a prefilled order message only if `WHATSAPP_NUMBER` is configured. Do not claim that automated WhatsApp sending is available without the WhatsApp Business API/provider.
- Email confirmations via an email provider (e.g. Resend) only if valid environment credentials and sender domain are configured. Otherwise show a clear admin warning and keep order creation working.
- Meta Pixel / Google Analytics optional, loaded only according to applicable consent. Do not send private customer details to analytics.
- SEO structured data using real catalog data only.
- No Instagram Graph API scraping or fake social feed.

## 12. Netlify deployment

- Configure the repository to deploy Next.js on Netlify using the currently supported Next.js adapter/OpenNext path.
- Connect Git repo in Netlify for continuous deployment and previews.
- Document build settings, runtime, redirects/rewrites, environment variables and Supabase Auth callback URLs.
- Keep the service role key server-only.
- Add `.env.example` with empty placeholders only; no real credentials.
- Add `netlify.toml` only if needed by the current adapter; avoid old SPA catch-all redirects that break Next SSR routes.
- Test a production build locally and, when available, a Netlify Deploy Preview.
- Do not connect external accounts, expose keys, push commits or publish production without explicit owner confirmation.

Variables expected (names may be adapted to the official current client integration):

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_SITE_URL=
WHATSAPP_NUMBER=
RESEND_API_KEY=
EMAIL_FROM=
NEXT_PUBLIC_META_PIXEL_ID=
NEXT_PUBLIC_GA_MEASUREMENT_ID=
```

## 13. Design system components

Create reusable components, not giant page files:

- `BrandLogo`, `SiteHeader`, `MobileNavDrawer`, `AnnouncementBar`, `SiteFooter`.
- `HeroEditorial`, `CollectionTile`, `ProductCard`, `ProductGrid`, `ProductGallery`, `ScentNotes`, `PriceDisplay`, `StockBadge`.
- `CartDrawer`, `CartItem`, `CouponForm`, `CheckoutForm`, `OrderSummary`, `OrderStatusTimeline`.
- `AdminShell`, `AdminSidebar`, `AdminTopbar`, `StatCard`, `SalesChart`, `OrdersTable`, `ProductEditor`, `ProductLivePreview`, `StockBadge`, `ConfirmDialog`, `DataTable`, `FormSection`.
- `MotionReveal`, `MotionPage`, `ReducedMotionProvider` or an equivalent accessible pattern.
- `EmptyState`, `ErrorState`, `Skeleton`, `Toast`, `FormErrorSummary`.

Centralize design tokens and breakpoints. Keep UI labels French, grammar checked, and currency consistently formatted as DT.

## 14. Suggested project organisation

```text
src/
  app/
    (storefront)/
    admin/
    api/
  components/
    brand/
    storefront/
    admin/
    ui/
    motion/
  features/
    catalog/
    cart/
    checkout/
    orders/
    inventory/
    promotions/
  lib/
    supabase/
    auth/
    validation/
    pricing/
    shipping/
    security/
  types/
  styles/
supabase/
  migrations/
  seed.sql
  tests/
public/
  brand/
  images/
```

Adapt to current Next.js conventions and the current repository. Avoid overengineering or needless abstractions.

## 15. Seed data and product copy rules

- Create a small development seed of clearly fictional sample products (e.g. “Ambre Signature”, “Bois Velours”, “Rose Lumière”) with a `DEMO` indicator in seed documentation.
- Do not claim these are actual stock items or actual notes/formulas.
- Do not invent stock quantities, real shipping rates, customer reviews, delivery promises or company details.
- Build product forms so owner can enter real catalog data easily.
- Store `product_type` as `inspired_profile` or `original_creation`; use independent, generic descriptions rather than protected brand identifiers.

## 16. Tests and acceptance criteria

Create and run tests:

### Unit tests
- Price/discount/shipping calculations.
- Coupon valid/expired/limit cases.
- Phone/address validation.
- Order status transition rules.
- Stock reserve/release idempotency logic.

### Database / RLS tests
- Anonymous visitors can read only published catalog data.
- Anonymous visitors cannot read or write orders, profiles, stock or audit logs.
- Customer A cannot read Customer B's orders.
- Staff roles only have their permitted access.
- Public visitor cannot upload/replace/delete product images.

### E2E tests
- Browse product, select variant, add to cart.
- Update cart quantity.
- Place guest COD order successfully.
- Attempt checkout with insufficient stock and receive a clear error.
- Double-submit checkout and verify only one order is created.
- Admin login, create product, publish product, change stock.
- Admin confirms and updates an order.
- Cancel order and verify stock release exactly once.
- Mobile view at 360px with no horizontal overflow.

### Build / quality
- `npm run lint`, `npm run typecheck`, `npm test`, Playwright e2e and production build must pass or document exact blockers.
- No broken images, dead links, inert buttons, fake success messages, console errors or unhandled promises.
- Lighthouse mobile review and accessibility keyboard pass.

## 17. Working method - mandatory

1. **Inspect first**: list repository contents, package manager, current branch/status, existing components and environment variable names. Do not overwrite existing work blindly.
2. **Read brief/assets**: summarize video-derived design points and confirm assets found.
3. **Write implementation plan**: architecture, routes, schema, risks and phases. Then implement without waiting for another prompt.
4. **Build in vertical slices**: foundation → Supabase schema/security → catalog → cart/checkout → admin → motion/polish → deployment readiness.
5. **After each slice**: run typecheck/lint/tests/build, fix errors before proceeding.
6. **Never use fake data in production UI**: seeded data must be explicitly demo; real app queries Supabase.
7. **Never leave placeholder buttons or links**: implement behavior or label the feature as unavailable/disabled until configured.
8. **Security before convenience**: no service role in browser, RLS on every exposed table, server-side role verification, validation of every mutation.
9. **Do not invent missing business facts**: create settings/empty states and list the fields the owner must fill.
10. **Do not commit, push, connect third-party accounts, use real secrets, or deploy to production without explicit confirmation.** Prepare deployment-ready configuration and instructions.

## 18. Final deliverables from Claude Code

At completion, provide:

- Full source code for the customer storefront and admin dashboard.
- Supabase migrations, seed data, RLS policies and policy tests.
- `.env.example` without secrets.
- Netlify-ready configuration.
- `README.md` with local setup, Supabase setup, admin bootstrap, migrations, tests, build and Netlify deployment steps.
- `ADMIN_GUIDE.md` with products, variants, stock, orders, coupons, shipping, content and user roles.
- `STORE_OWNER_CHECKLIST.md` listing real information the owner must enter before launch.
- Screenshots or a concise list of completed pages and responsive checks.
- Test/build results and any remaining blockers.
- Exact commands to run locally and exact manual steps to deploy after owner approval.

**Priorité absolue : une expérience parfum premium, extrêmement soignée, rapide et mobile-first ; un checkout COD fiable ; un admin complet ; une base Supabase sécurisée ; un projet prêt pour Netlify.**
