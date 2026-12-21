# CAHIER DES CHARGES - ÉCLAT PARFUMS

**Version 1.0 - 21 décembre 2026**  
Site e-commerce parfumerie - Tunisie  
Fonctionnel • UX/UI • Technique • Administration

## Assets visuels
- `assets/ECLAT_LOGO.svg` - logo vectoriel.
- `assets/ECLAT_LOGO_DARK.png` - logo sur fond sombre.
- `assets/ECLAT_FAVICON.png` - favicon.
- `assets/ECLAT_MOODBOARD.png` - moodboard / maquette d’intention.
- `assets/VIDEO_REFERENCE_CONTACT_SHEET.jpg` - captures de la vidéo fournie.

CAHIER DES CHARGES

Fonctionnel • UX/UI • Technique • Administration

Site e-commerce de parfumerie - Tunisie

Moodboard et maquette d’intention - référence visuelle, non capture de l’application finale.

Version 1.0  |  21/12/2026  |  Marque : ÉCLAT PARFUMS


## 1. Synthèse du projet

ÉCLAT PARFUMS est une marque tunisienne de parfumerie proposant des parfums inspirés de grandes familles olfactives ainsi que des créations personnelles. Le site doit transformer le stock existant de la boutique physique en catalogue digital, faciliter les commandes dans toute la Tunisie et offrir à l’équipe un back-office simple à utiliser.


|Paramètre|Décision de cadrage|

|---|---|

|Nom de marque|ÉCLAT PARFUMS|

|Signature|Plus qu’un parfum… une émotion ♡|

|Marché de lancement|Tunisie - livraison nationale|

|Fourchette de prix communiquée|15 à 30 DT - prix réels par produit/volume à confirmer|

|Produits|Parfums inspirés + créations originales|

|Stock|Stock physique déjà disponible - inventaire initial à saisir|

|Paiement MVP|Paiement à la livraison (COD)|

|Langue de lancement|Français, structure prête pour une future version arabe RTL|

|Stack souhaitée|Next.js + TypeScript + Supabase + Netlify|

|Objectif business long terme|50 commandes livrées par jour - objectif, non garantie|

|Budget initial annoncé|Moins de 500 DT, hors stock et temps de développement|




|PRINCIPE DE LANCEMENT Construire d’abord un MVP professionnel, sécuriser les commandes et la gestion du stock, puis investir dans l’acquisition payante uniquement après mesure du coût par commande livrée et de la marge nette.|

|---|




### Hypothèses à confirmer avant ouverture publique

- Nombre exact de références et volumes (ml) disponibles.

- Prix de vente, coût de revient et marge de chaque référence.

- Frais de livraison par gouvernorat, délai moyen et politique de retour du transporteur.

- Coordonnées officielles : adresse, téléphone, WhatsApp, email et identifiant fiscal/commercial si applicable.

- Dossier de conformité des formulations, étiquetage et pièces réglementaires requises.

- Nom de domaine disponible et accès au compte Netlify/Supabase.


## 2. Analyse de la vidéo de référence

La vidéo fournie dure environ 68 secondes et montre une interface e-commerce en cours de manipulation. Elle ne montre pas une parfumerie : le produit filmé est un vêtement. Nous retenons donc le langage visuel, les comportements d’interface et les animations observables, puis les adaptons au catalogue de parfums.

Planche de contact : images extraites de la vidéo à intervalles réguliers.


|Moment approximatif|Observation|Adaptation ÉCLAT|

|---|---|---|

|0:03|Écran d’accès administrateur, ambiance sombre.|Login admin sobre, logo or, accès protégé.|

|0:08–0:18|Dashboard avec navigation latérale, cartes KPI, graphiques et liste récente.|Dashboard ventes, commandes, stock faible, clients et commandes récentes.|

|0:23–0:38|Formulaire de création produit en thème sombre, champs groupés, états, palette/swatches et aperçu produit latéral.|Product editor avec galerie, prix, volume, notes olfactives, stock, statut, visibilité et preview live.|

|0:43–0:48|Storefront minimal, grand titre éditorial, navigation discrète, cartes collection.|Accueil immersif, hero parfum, catégories Femme/Homme/Mixte/Coffrets et best-sellers.|

|0:53–1:03|Page produit avec très grande image détourée, informations alignées à droite et fond de collection coloré.|Page parfum à image dominante, notes, volume, prix, stock et CTA fixe mobile.|




|RÈGLE DE DESIGN Reprendre l’idée d’un back-office sombre et dense, mais garder le site public plus éditorial et respirant. Les animations doivent renforcer le produit, jamais retarder l’achat ni pénaliser les téléphones.|

|---|




## 3. Branding et direction artistique

Logo vectoriel de travail - version fond sombre.


### Positionnement

Une parfumerie accessible au rendu premium : l’élégance visuelle d’une maison de parfum, avec des prix accessibles, une sélection claire et une relation client de proximité en Tunisie.


|Élément|Spécification|

|---|---|

|Nom|ÉCLAT PARFUMS|

|Tagline|Plus qu’un parfum… une émotion ♡|

|Promesse|Trouvez une fragrance qui correspond à votre style et à votre moment.|

|Personnalité|Élégante, sensorielle, chaleureuse, sûre d’elle, jamais ostentatoire.|

|Ton rédactionnel|Français clair, concis, chaleureux. Pas de promesses exagérées.|

|Logo|Monogramme E évoquant un flacon, wordmark serif, signature en dessous.|




### Palette de couleurs


|Token|Hex|Usage|

|---|---|---|

|Obsidian|#0B0A09|Header, footer, admin, fonds premium.|

|Champagne Gold|#D4AF37|CTA principal, icônes, lignes, détails.|

|Warm Ivory|#F7F4EF|Fond des pages catalogue et formulaires.|

|Sand Beige|#E8D8C5|Sections secondaires, cartes, fonds doux.|

|Amber|#9B5E2E|Accents de collection, notes chaudes.|

|Muted Text|#746E67|Texte secondaire et métadonnées.|




### Typographie et iconographie

- Titres : Cormorant Garamond ou Playfair Display, avec fallback Georgia.

- Interface et descriptions : Manrope ou Inter, avec fallback Arial/sans-serif.

- Icônes : Lucide, traits fins cohérents. Ne pas mélanger plusieurs bibliothèques.

- Boutons : libellés courts, contraste élevé, coins modérément arrondis.

- Rayons : 4 à 10 px ; éviter les grosses cartes arrondies partout.


### Direction photo

- Packshots nets, flacon centré, éclairage contrôlé, fond transparent ou ivoire pour le catalogue.

- Photos éditoriales sombres noir/ambre/fleurs pour les bannières et campagnes.

- Minimum conseillé : image principale 4:5, galerie 1:1 ou 4:5, bannière large 16:9.

- Les images décoratives ne doivent jamais masquer la couleur réelle du parfum ou le volume du flacon.

- Ne pas utiliser de logos de marques tierces ni laisser croire à une affiliation officielle.


## 4. Motion design et animations

Le rythme demandé est proche de la vidéo de référence : révélation progressive, images fortes, transitions fluides et micro-interactions. La livraison doit rester performante sur mobile 4G et respecter les préférences d’accessibilité.


|Interaction|Comportement attendu|Durée / règle|

|---|---|---|

|Hero d’accueil|Image bouteille avec léger zoom/parallaxe, texte entrant en fondu et déplacement vertical discret.|700–900 ms, une seule fois au chargement.|

|Scroll reveal|Sections et cartes apparaissent quand elles entrent dans la zone visible.|400–650 ms, décalage court entre éléments.|

|Product hover|Zoom léger de l’image ou seconde photo ; élévation minime de la carte.|180–260 ms, désactivé tactile.|

|Collection transition|La couleur de fond et les visuels changent lors du changement de collection.|250–400 ms, sans flash.|

|Add to cart|Micro-feedback, compteur panier actualisé, ouverture d’un mini drawer.|220–320 ms.|

|Admin navigation|Transitions de page et état actif du menu.|150–220 ms.|

|Preview produit|Mise à jour instantanée de la prévisualisation quand le titre, prix, photo ou thème change.|Sans rechargement complet.|

|Motion accessibilité|Respect strict de prefers-reduced-motion ; aucune animation essentielle ne bloque l’usage.|Désactiver parallaxe et grands mouvements.|




|VIDÉO HERO La vidéo de la marque n’a pas été fournie comme asset de production. Pour le MVP, utiliser une image hero premium (poster) avec animation CSS légère. Prévoir un champ admin pour ajouter plus tard une vidéo MP4/WebM optimisée, muette par défaut, avec poster et bouton pause.|

|---|




## 5. Architecture de navigation et parcours


### Site client


|Route|Rôle|Priorité|

|---|---|---|

|/|Accueil éditorial et accès rapide aux collections.|MVP|

|/boutique|Tous les parfums, recherche, filtres, tri.|MVP|

|/collections/femme|Catalogue Femme.|MVP|

|/collections/homme|Catalogue Homme.|MVP|

|/collections/mixte|Catalogue Mixte.|MVP|

|/collections/coffrets|Coffrets et packs cadeaux.|MVP|

|/parfum/[slug]|Détail produit et ajout panier.|MVP|

|/panier|Panier, quantités, coupon, frais estimés.|MVP|

|/commande|Checkout invité, coordonnées et paiement COD.|MVP|

|/commande/confirmation/[ref]|Confirmation de commande.|MVP|

|/suivi-commande|Suivi par référence + téléphone vérifié.|MVP|

|/a-propos|Histoire et valeurs.|MVP|

|/contact|Coordonnées, WhatsApp, formulaire.|MVP|

|/faq|Livraison, commande, produits, retours.|MVP|

|/livraison-retours|Conditions et frais.|MVP|

|/confidentialite|Politique de confidentialité.|MVP|

|/conditions-generales|CGV / informations légales.|MVP|

|/compte|Espace client facultatif : profil et commandes.|V1.1|




### Parcours de commande principal

- Accueil → collection ou recherche → fiche produit.

- Choix variante/volume (si disponible) → quantité → ajouter au panier.

- Panier → vérification des quantités et frais → checkout invité.

- Validation serveur du stock, du prix, du coupon et de l’adresse.

- Création de commande COD → numéro de commande unique → page de confirmation.

- Notification selon canaux configurés → préparation → expédition → livraison / retour.


|RÈGLE UX Aucun compte client ne doit être obligatoire pour commander. Le parcours de checkout doit être court, utilisable d’une seule main sur mobile et afficher clairement le total et les frais avant validation.|

|---|




## 6. Maquettes fonctionnelles - partie client


### 6.1 Accueil

- Barre supérieure : livraison nationale / offre active, uniquement si le paramètre est activé.

- Header : logo, Accueil, Boutique, Femme, Homme, Mixte, À propos ; recherche, compte, panier. Mobile : menu burger + icônes, navigation tiroir.

- Hero 70–85vh desktop : image ou vidéo premium, titre « Laissez votre parfum raconter votre histoire », sous-texte, CTA « Découvrir la collection ».

- Bloc catégories 4 tuiles : Femme, Homme, Mixte, Coffrets.

- Best-sellers : grille de 4 à 8 produits, prix en DT et badge stock/édition si pertinent.

- Storytelling : découverte de la marque / créations originales.

- Bandeau bénéfices : livraison en Tunisie, paiement à la livraison, service client, emballage soigné.

- Avis clients uniquement s’ils sont authentiques et modérés.

- Footer : menu, contact, réseaux, conditions, confidentialité.


### 6.2 Boutique / listing

- Titre collection + description courte.

- Recherche instantanée ou soumission avec état vide explicite.

- Filtres : genre, famille olfactive, prix min/max, disponibilité, volume si la donnée existe.

- Tri : nouveautés, prix croissant/décroissant, popularité (si données fiables).

- Carte produit : image, nom, famille, volume, prix, ancien prix si promotion réelle, bouton rapide.

- Pagination ou « Charger plus » accessible ; conserver filtres dans URL.


### 6.3 Fiche parfum

- Galerie visuelle 1 grande image + miniatures ; zoom accessible.

- Titre, sous-description, prix DT, prix promotionnel éventuel.

- Volume/variante comme sélecteur si plusieurs formats.

- Disponibilité en stock, quantité, estimation livraison si configurée.

- Description, famille olfactive, notes de tête/cœur/fond seulement si documentées.

- CTA principal « Ajouter au panier », secondaire WhatsApp « Poser une question ».

- Produits similaires et recommandations.

- Mention claire si la fragrance est une création ÉCLAT ou une inspiration olfactive indépendante.


### 6.4 Panier et checkout


|Écran|Champs / règles|

|---|---|

|Panier|Produit, image, variante/volume, prix unitaire, quantité, supprimer, sous-total, code promo.|

|Identité|Nom, prénom, téléphone requis ; email facultatif.|

|Adresse|Gouvernorat, délégation, adresse détaillée, repère facultatif.|

|Livraison|Tarif configuré par zone, délai indicatif si communiqué par transporteur.|

|Paiement|COD au MVP ; autres modes masqués tant qu’ils ne sont pas configurés et testés.|

|Confirmation|Récapitulatif complet, total TTC si applicable, frais, politique de contact/retour et consentement nécessaire.|




|VALIDATION DU PRIX Le navigateur ne fait jamais foi pour le prix. Le serveur recharge les prix et stocks depuis Supabase et recalcule tous les montants avant de créer la commande.|

|---|




## 7. Maquettes fonctionnelles - espace administrateur

L’espace admin reprend l’esprit du panneau visible dans la vidéo : fond charcoal/noir, sidebar fixe, zones de travail sobres, cartes KPI et formulaires regroupés. Il doit être lisible, dense mais pas surchargé.


|Route admin|Fonctions|

|---|---|

|/admin/login|Connexion sécurisée ; aucun lien d’inscription admin public.|

|/admin/dashboard|KPI, commandes récentes, ventes par période, alertes de stock.|

|/admin/produits|Liste, recherche, filtres, statut, stock, actions groupées.|

|/admin/produits/nouveau|Création produit avec aperçu live.|

|/admin/produits/[id]|Édition, images, variantes, notes, prix, stock, SEO.|

|/admin/commandes|Filtres statut, date, ville, téléphone, référence.|

|/admin/commandes/[id]|Détail, coordonnées, lignes, historique, changement de statut, impression.|

|/admin/stock|Quantités par produit/variante, seuil bas, mouvements, ajustement motivé.|

|/admin/clients|Liste des clients et historique des commandes, données limitées par rôle.|

|/admin/categories|Genres, collections, ordre, image, visibilité.|

|/admin/promotions|Coupons en pourcentage ou montant fixe, validité, seuil minimum, limites.|

|/admin/livraison|Frais par gouvernorat/zone, seuil de livraison offerte, texte de délai.|

|/admin/contenu|Hero, bannières, blocs éditoriaux, FAQ, textes du footer.|

|/admin/theme|Palette et styles des sections/collections, logo, favicon, aperçu responsive.|

|/admin/rapports|Ventes, commandes livrées, panier moyen, produits vendus, taux d’annulation.|

|/admin/parametres|Infos boutique, WhatsApp, email, réseaux, rôles, configuration générale.|




### Dashboard

- KPI : commandes reçues aujourd’hui, commandes à traiter, CA confirmé/livré selon filtre, stock faible.

- Graphique ventes par jour/semaine/mois.

- Tableau « Dernières commandes » avec référence, client, ville, total, statut, heure.

- Widget « Stock faible » et produits les plus vendus.

- Filtres de période : 7 jours, 30 jours, 90 jours, période personnalisée.


### Éditeur produit avec aperçu live

- Colonne centrale : nom, slug, description, catégorie, type, famille olfactive, statut.

- Bloc variantes : volume ml, SKU, prix DT, prix barré, stock, variante par défaut.

- Bloc images : upload multiple, ordre, image principale, texte alternatif.

- Bloc notes : tête, cœur, fond ; ne pas inventer si les données ne sont pas fournies.

- Colonne droite : preview de la carte produit et de la fiche produit.

- Thèmes/swatches par collection : Obsidian, Amber, Ivory, Rose ; sauvegarde de configuration.

- Boutons : Enregistrer brouillon, Publier, Annuler ; confirmation si changement destructif.


## 8. Règles métier et exigences fonctionnelles


|ID|Règle|Critère de réussite|

|---|---|---|

|BR-01|Produit publié uniquement si nom, slug, prix, image principale et statut sont valides.|Impossible de publier une fiche incomplète.|

|BR-02|Stock géré au niveau de la variante/volume lorsqu’il y a plusieurs formats.|Le stock disponible s’affiche correctement.|

|BR-03|Commande invité autorisée sans compte client.|Checkout accessible sans login.|

|BR-04|Le total est recalculé côté serveur.|Impossible de forger prix/frais/coupon via DevTools.|

|BR-05|Stock vérifié et réservé atomiquement à la création de commande.|Deux commandes simultanées ne peuvent pas vendre la dernière unité deux fois.|

|BR-06|Annulation ou échec de livraison restaure le stock une seule fois.|Pas de double restitution.|

|BR-07|Historique des changements de statut conservé.|Admin peut auditer qui a modifié quoi et quand.|

|BR-08|Promotion validée par dates, état, minimum, plafond et nombre d’usages.|Codes invalides/refusés avec message précis.|

|BR-09|Frais de livraison administrables par zone.|Aucun frais inventé ou hardcodé.|

|BR-10|Les avis doivent être associés à une expérience vérifiable ou modérés.|Pas de faux témoignages.|

|BR-11|Aucune marque tierce utilisée comme nom officiel de produit sans droit.|Copywriting indépendant et non trompeur.|

|BR-12|Suppression produit remplacée par archivage si déjà commandé.|Historique de commande préservé.|




### Statuts recommandés


|Domaine|États|

|---|---|

|Produit|draft → published → archived|

|Commande|pending → confirmed → preparing → shipped → delivered|

|Issues commande|cancelled, failed_delivery, returned|

|Paiement|unpaid, paid, refunded (COD = unpaid avant remise au transporteur/encaissement confirmé)|

|Mouvement stock|in, out, reservation, release, correction, return|




|RÈGLE SUR LES COMMANDES COD Créer la commande avec un statut pending, puis confirmer par l’équipe ou par un processus de validation. Si le stock est réservé à la création, chaque annulation/échec doit déclencher une restitution idempotente et journalisée.|

|---|




## 9. Modèle de données Supabase

PostgreSQL est la source de vérité. Les prix sont stockés en numeric(10,3) pour respecter les millièmes du dinar tunisien ; ne pas utiliser de calculs monétaires flottants côté serveur.


|Table|Champs principaux / usage|

|---|---|

|profiles|id = auth.users.id, first_name, last_name, phone, role, avatar_url, created_at.|

|categories|id, name, slug, gender, description, image_path, sort_order, is_active.|

|products|id, name, slug, sku_base, short_description, description, category_id, gender, product_type, scent_family, inspiration_profile, status, is_featured, seo_title, seo_description.|

|product_variants|id, product_id, volume_ml, sku, price_tnd, compare_at_price_tnd, stock_qty, low_stock_threshold, is_default, is_active.|

|product_images|id, product_id, storage_path, alt_text, sort_order, is_primary.|

|product_notes|id, product_id, note_type(top/heart/base), note_name, sort_order.|

|orders|id, order_number, customer_id nullable, customer_name, phone, email, governorate, delegation, address, subtotal_tnd, shipping_fee_tnd, discount_tnd, total_tnd, payment_method, payment_status, order_status, customer_note, created_at.|

|order_items|id, order_id, product_id nullable, variant_id nullable, product_name_snapshot, sku_snapshot, volume_snapshot, unit_price_tnd, quantity, line_total_tnd.|

|order_status_history|id, order_id, old_status, new_status, note, changed_by, created_at.|

|stock_movements|id, variant_id, order_id nullable, movement_type, quantity_delta, reason, actor_id, created_at.|

|shipping_zones|id, governorate, delegation nullable, fee_tnd, free_from_tnd nullable, eta_text, is_active.|

|coupons|id, code, discount_type, discount_value, minimum_order_tnd, starts_at, ends_at, usage_limit, used_count, is_active.|

|coupon_redemptions|id, coupon_id, order_id, customer_phone, discount_tnd, created_at.|

|site_settings|key, value_json, updated_by, updated_at.|

|content_blocks|id, block_key, title, body, image_path, cta_label, cta_url, is_active, sort_order.|

|reviews|id, product_id, order_id nullable, display_name, rating, body, status, created_at.|

|newsletter_subscribers|id, email, consent_at, status.|

|audit_logs|id, actor_id, action, entity_type, entity_id, before_json, after_json, created_at.|




### Indexes et contraintes

- Unique index sur products.slug, product_variants.sku, orders.order_number et coupons.code.

- Index sur products.status/category_id, product_variants.product_id, orders.created_at/status/phone, order_items.order_id.

- Foreign keys explicites, contraintes CHECK sur montants positifs, quantité > 0 et rating 1–5.

- Order items doivent conserver un snapshot du nom, volume, SKU et prix au moment de la commande.


## 10. Sécurité Supabase et contrôle d’accès


|RÈGLE NON NÉGOCIABLE Activer RLS sur chaque table exposée via l’API. Ne jamais exposer SUPABASE_SERVICE_ROLE_KEY ou une secret key dans le navigateur, dans un fichier NEXT_PUBLIC_* ou dans Git.|

|---|




|Ressource|Accès public (anon)|Client connecté|Admin / staff|

|---|---|---|---|

|categories|Lire catégories actives uniquement.|Identique.|CRUD selon rôle.|

|products / variants / images|Lire produits publiés et variantes actives.|Identique.|CRUD selon rôle.|

|profiles|Aucun accès.|Lire/modifier son profil limité.|Lire selon permission.|

|orders / order_items|Aucun accès direct. Checkout via endpoint serveur validé.|Lire ses commandes si compte associé.|Lire et gérer selon rôle.|

|stock_movements|Aucun accès.|Aucun accès.|Lecture/écriture selon rôle, via logique contrôlée.|

|coupons|Pas de lecture des règles internes ; validation serveur.|Validation par endpoint.|CRUD selon rôle.|

|site_settings|Lire uniquement paramètres explicitement publics.|Identique.|CRUD selon rôle.|

|storage product-media|Lecture publique des images publiées.|Identique.|Upload/update/delete avec policy.|

|audit_logs|Aucun accès.|Aucun accès.|Owner/admin uniquement.|




### Mesures obligatoires

- Créer une fonction SQL helper sécurisée is_staff()/has_role() si nécessaire ; éviter les récursions RLS sur profiles.

- Rédiger les policies SELECT/INSERT/UPDATE/DELETE séparément, avec rôles explicites et grants minimaux.

- Tester chaque policy avec anon, customer, fulfillment, manager et admin ; utiliser supabase test db/pgTAP.

- Checkout invité via Route Handler Next.js côté serveur, validation Zod, rate limit et calcul serveur. Appel RPC transactionnel pour prix/stock/commande.

- Créer une fonction transactionnelle place_guest_order qui vérifie statut produit, prix, coupon, frais, stock et effectue la réservation sans race condition ; limiter EXECUTE au rôle serveur adapté.

- Les transitions d’annulation/échec doivent restaurer le stock de manière idempotente.

- Journaliser les changements admin (prix, stock, statut commande, paramètres de livraison).

- Limiter les tentatives de login et de suivi commande ; ne jamais exposer email/téléphone complet dans les pages publiques.


### Supabase Storage

Bucket public product-media pour les images visibles du catalogue, avec écriture réservée aux utilisateurs administrateurs autorisés. Les fichiers privés (si documents internes sont ajoutés plus tard) doivent rester dans un bucket privé et utiliser des URLs signées courtes.


## 11. Architecture technique et déploiement


|Couche|Choix recommandé|Responsabilité|

|---|---|---|

|Frontend / SSR|Next.js App Router + TypeScript|Pages publiques SEO, espace compte, admin.|

|UI|Tailwind CSS + composants accessibles (shadcn/ui ou équivalent)|Design system cohérent et responsive.|

|Animations|Framer Motion + CSS transforms|Révélations, transitions, drawers, micro-interactions.|

|Backend data|Supabase PostgreSQL|Produits, variantes, commandes, stock, coupons, paramètres.|

|Auth|Supabase Auth + @supabase/ssr|Session admin/client en cookies, contrôles serveur.|

|Media|Supabase Storage|Images produit, bannières, logo.|

|Server logic|Next.js Route Handlers / Server Actions|Checkout, calcul, actions admin, notifications.|

|Hosting|Netlify avec adaptateur Next.js/OpenNext|Build, SSR/functions, previews et production.|

|Tests|Vitest/Jest + Playwright + tests RLS pgTAP|Logique, parcours navigateur, sécurité.|

|Monitoring|Logs Netlify/Supabase + Analytics consent-based|Erreurs et performance.|




### Variables d’environnement


|Variable|Exposition|Usage|

|---|---|---|

|NEXT_PUBLIC_SUPABASE_URL|Publique|URL projet Supabase.|

|NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY|Publique|Clé publishable, protégée par RLS.|

|SUPABASE_SERVICE_ROLE_KEY|Serveur uniquement|Tâches privilégiées depuis Route Handler/server uniquement.|

|NEXT_PUBLIC_SITE_URL|Publique|URL canonique du storefront.|

|WHATSAPP_NUMBER|Publique|Numéro entreprise au format international sans +.|

|RESEND_API_KEY|Serveur uniquement, optionnel|Emails de commande si service connecté.|

|NEXT_PUBLIC_META_PIXEL_ID|Publique, optionnel|Pixel Meta après consentement.|

|NEXT_PUBLIC_GA_MEASUREMENT_ID|Publique, optionnel|Analytics après consentement.|




### Netlify : déploiement

- Connecter le dépôt Git à Netlify ; build via la configuration Next.js/OpenNext maintenue par Netlify.

- Configurer les variables d’environnement dans le dashboard Netlify par contexte (production, deploy preview).

- Ne pas ajouter de règle SPA /* /index.html 200 qui pourrait casser SSR et endpoints Next.js.

- Configurer le domaine personnalisé, HTTPS, URLs d’auth callback Supabase, URL de site et redirects si nécessaires.

- Exécuter build, tests, smoke tests, puis publier. Toute modification d’environnement doit être suivie d’un redeploy.

- Ne pas pousser les secrets dans le dépôt et ne pas lancer de déploiement production sans validation explicite du propriétaire.


|NOTE BUDGET / SUPABASE FREE Le plan gratuit convient au prototypage et à la validation initiale, mais il a des quotas et les projets gratuits peuvent être mis en pause après une semaine d’inactivité. Il ne remplace pas une stratégie de sauvegarde et de continuité pour une boutique qui vend quotidiennement. Évaluer le plan payant avant les campagnes à volume soutenu.|

|---|




## 12. Responsive, performance, SEO et accessibilité


### Responsive


|Breakpoint indicatif|Comportement|

|---|---|

|Mobile 360–767 px|Menu burger, hero vertical, grille 2 colonnes, filtre en drawer, CTA produit fixe en bas, checkout en une colonne.|

|Tablet 768–1023 px|Navigation compacte, grilles 2–3 colonnes, admin sidebar repliable.|

|Desktop 1024–1439 px|Header complet, grilles 3–4 colonnes, page produit 2 colonnes.|

|Large desktop 1440 px+|Largeur max 1440–1600 px, marges généreuses, hero editorial large.|




### Performance

- Images en AVIF/WebP et tailles adaptées ; lazy-load sous la ligne de flottaison.

- Précharger seulement le visuel hero et les polices critiques.

- Limiter les vidéos, scripts tiers, animations coûteuses et bibliothèques redondantes.

- Objectif Lighthouse indicatif : Performance mobile ≥ 85, Accessibility ≥ 95, Best Practices ≥ 90, SEO ≥ 90 (à mesurer, non garanti).

- Prévoir états skeleton, erreur, liste vide et retry sur toute donnée chargée.


### SEO

- Metadata, title et description uniques par page et produit.

- Open Graph images, canonical URLs, sitemap.xml, robots.txt.

- Données structurées Organization, WebSite, Product et BreadcrumbList si données réelles disponibles.

- URLs propres : /parfum/slug, /collections/femme.

- Pas d’avis, prix barrés ou disponibilité inventés dans les données structurées.


### Accessibilité

- Contraste WCAG AA autant que possible, focus visible, navigation clavier complète.

- Labels explicites, erreurs de formulaires associées aux champs, aria-live pour panier/notifications.

- Alt text descriptif pour chaque image produit.

- Cibles tactiles de 44 px minimum.

- Respect de prefers-reduced-motion ; ne pas communiquer uniquement par couleur.


## 13. Plan de tests et critères d’acceptation


|Zone|Tests obligatoires|

|---|---|

|Catalogue|Filtres, recherche, tri, pagination, slug, produits non publiés non visibles.|

|Fiche produit|Variantes, prix, stock, image principale, quantité, CTA, recommandations.|

|Panier|Ajouter, retirer, changer quantité, recalcul, persistance locale/session et coupon.|

|Checkout|Champs obligatoires, téléphone, adresse, zone, frais, total serveur, commande créée une seule fois.|

|Stock|Dernière unité, commandes concurrentes, annulation et restitution idempotente.|

|Admin|Login, RBAC, CRUD produit, upload, commandes, statuts, export, paramètres.|

|RLS|Anon ne peut lire ni modifier commandes, profils, clients, mouvements stock ou audit.|

|Storage|Anon lit images publiques ; anon ne peut pas uploader/supprimer.|

|Responsive|360px, 390px, 768px, 1024px, 1440px, pas de scroll horizontal.|

|Performance|Lighthouse, taille images, lazy loading, pas de CLS majeur.|

|Deployment|Build Netlify réussi, routes admin protégées, variables sécurisées, callbacks auth corrects.|




### Définition de terminé (Definition of Done)

- Aucune page clé en placeholder ; chaque bouton a une action réelle ou est explicitement désactivé.

- Migrations Supabase reproductibles, seed de démonstration séparé des vraies données.

- RLS active sur toutes les tables concernées et tests passent.

- Aucun secret serveur dans le bundle client ou Git.

- Parcours de commande COD testé du produit à la confirmation.

- Admin peut créer/modifier/archiver un produit et traiter une commande.

- Mobile et desktop vérifiés manuellement.

- README, .env.example, procédure Supabase et guide Netlify livrés.


## 14. Plan de réalisation


|Phase|Livrables|Validation|

|---|---|---|

|0 - Audit (J1)|Inspection dépôt, assets, design tokens, architecture, risques.|Plan technique et structure validés.|

|1 - Fondation (J2–3)|Next.js, TS, Tailwind, Supabase clients, env schema, lint/typecheck.|Build local OK.|

|2 - Supabase (J4–5)|Migrations, tables, enums/checks/indexes, RLS, storage policies, seed, tests.|RLS tests passent.|

|3 - Storefront (J6–9)|Accueil, boutique, collection, fiche produit, recherche, panier responsive.|Catalogue réel Supabase.|

|4 - Checkout (J10–11)|Commande invitée COD, validation serveur, réservation stock, confirmation.|Commande test end-to-end.|

|5 - Admin (J12–16)|Auth/RBAC, dashboard, produits, commandes, stock, clients, settings.|Admin workflows passent.|

|6 - Motion & polish (J17–18)|Animations, responsive QA, SEO, performance, accessibility.|Audit final.|

|7 - Deploy readiness (J19–20)|Netlify configuration, docs, variables, deploy preview, smoke tests.|Prêt pour validation propriétaire.|




|BUDGET Avec moins de 500 DT, privilégier les plans gratuits, le développement réalisé par le propriétaire, un domaine/hébergement maîtrisé et des visuels produits faits en boutique. Les coûts récurrents (domaine, hébergement, service email, publicité, transport, commissions) doivent être listés séparément avant la mise en production.|

|---|




### Objectif business

50 commandes par jour est une cible d’expansion. À 2 % de conversion, il faudrait environ 2 500 sessions qualifiées par jour pour 50 commandes, avant prise en compte des annulations et refus COD. Les KPI prioritaires sont : commandes confirmées, commandes livrées, panier moyen, coût d’acquisition par commande livrée, marge nette et taux de retour.


## 15. Conformité, risques et points de vigilance

- Parfums / produits cosmétiques : valider la classification, les dossiers techniques, la sécurité, l’étiquetage, la traçabilité des lots et les documents fournisseurs auprès des autorités et conseils compétents.

- L’ANMPS publie un guide de dossier technique cosmétique qui mentionne notamment, pour les compositions parfumantes, le certificat de conformité IFRA en vigueur et la catégorie d’usage déclarée ; vérifier la version et l’applicabilité exactes au produit vendu.

- Ne pas utiliser le nom, le logo, le flacon ou les éléments graphiques de marques tierces sans autorisation ; décrire plutôt des familles/notes olfactives génériques et être transparent sur la nature indépendante des produits.

- Afficher les informations du vendeur, les prix en DT, les frais de livraison, modalités de paiement, conditions de vente, politique de confidentialité et procédure de réclamation.

- Mettre en place une procédure de traitement des demandes clients, colis non livrés, refus COD, retours et remboursements selon les règles applicables et les accords du transporteur.

- Ne pas collecter plus de données personnelles que nécessaire ; limiter les accès internes et définir une durée de conservation.


### Sources techniques et références

- Netlify - Next.js on Netlify

- Netlify - Supabase integration

- Supabase - Row Level Security (mise à jour 16/12/2026)

- Supabase - SSR client creation

- Supabase - API keys

- Supabase - Storage access control

- Supabase - Pricing / Free plan limitations

- ANMPS - Guide d’élaboration du dossier technique des produits cosmétiques (16/05/2025)


|NOTE Ce cahier des charges est un document de conception et de développement. Il ne remplace pas un avis juridique, réglementaire, de sécurité produit ou de comptabilité en Tunisie.|

|---|




## 16. Checklist de lancement public

☐ Logo, favicon, domaine et handles sociaux validés.

☐ Inventaire produit : nom, type, famille, volume, prix, coût, stock, photos.

☐ Prix de vente, marge et frais de livraison validés par le propriétaire.

☐ Documents fournisseurs, conformité et étiquetage vérifiés.

☐ Téléphone, WhatsApp, email, adresse et horaires vérifiés.

☐ Pages légales, confidentialité, CGV, livraison et retours publiées.

☐ Compte owner/admin créé de manière sécurisée ; inscription publique admin désactivée.

☐ RLS et tests RLS passés ; Storage policies testées.

☐ Commande test COD passée, confirmée, expédiée et clôturée ; stock cohérent.

☐ Email/WhatsApp notifications testées si activées.

☐ Analytics / Meta Pixel uniquement après configuration et consentement requis.

☐ Backup/export database planifié ; limites du plan Supabase connues.

☐ Netlify deploy preview testé ; domaine et HTTPS actifs.

☐ Validation finale du propriétaire avant campagne publicitaire.


|SIGN-OFF Le propriétaire valide les informations réelles des produits, les prix, la livraison, les documents de conformité, les textes légaux, les accès et la publication en production.|

|---|



ÉCLAT PARFUMS

Plus qu’un parfum… une émotion ♡
