# ÉCLAT PARFUMS - Pack de démarrage

Ce dossier contient le cahier des charges, le master prompt Claude Code, le logo et les maquettes d'intention.

## Contenu

- `CAHIER_DES_CHARGES_ECLAT_PARFUMS.pdf` : version lecture / partage.
- `CAHIER_DES_CHARGES_ECLAT_PARFUMS.docx` : version éditable Word.
- `CAHIER_DES_CHARGES_ECLAT_PARFUMS.md` : version texte idéale pour Claude Code.
- `CLAUDE_CODE_PROMPT_ECLAT_PARFUMS.md` : instructions complètes à donner à Claude Code.
- `assets/ECLAT_LOGO.svg` : logo vectoriel principal.
- `assets/ECLAT_LOGO_DARK.png` : logo sur fond sombre.
- `assets/ECLAT_LOGO_TRANSPARENT.png` : logo export PNG.
- `assets/ECLAT_FAVICON.png` : icône.
- `assets/ECLAT_MOODBOARD.png` et variantes : pistes de maquettes storefront desktop/mobile et admin.
- `assets/VIDEO_REFERENCE_CONTACT_SHEET.jpg` : sélection de captures du clip de référence.

## Comment lancer Claude Code

1. Extraire le ZIP dans un dossier de travail.
2. Ouvrir ce dossier (ou le dépôt du projet existant) dans Claude Code.
3. Si le projet est déjà dans un dépôt, copier le dossier `assets/` et les deux fichiers de cahier des charges à la racine du dépôt sans écraser les sources existantes.
4. Ouvrir `CLAUDE_CODE_PROMPT_ECLAT_PARFUMS.md`, copier son contenu et le coller dans Claude Code.
5. Demander à Claude Code de lire en priorité le cahier des charges Markdown et d'utiliser le DOCX et la planche vidéo comme référence visuelle.
6. Créer le projet Supabase, appliquer les migrations générées par l'agent, puis renseigner les variables dans `.env.local` (local) et dans Netlify (déploiement). Ne jamais placer la service role key dans une variable `NEXT_PUBLIC_*`.
7. Tester les commandes en environnement de test avant d'ouvrir la boutique au public.

## Informations qui restent à renseigner par le propriétaire

- Vrais produits, photos, volumes, SKU, notes olfactives, prix, coûts et stocks.
- Nom de domaine acheté et configuration DNS.
- Téléphone, WhatsApp, email, adresse et horaires de la boutique.
- Frais de livraison par gouvernorat / délégation, délais et règles de retour du transporteur.
- Compte propriétaire/admin Supabase et utilisateurs internes.
- Documents fournisseurs et conformité réglementaire des parfums.
- Pages légales et coordonnées exactes du vendeur.

## Notes importantes

- Les maquettes visuelles sont des concepts de direction artistique, pas les captures d'une application déjà développée. Claude Code doit reconstruire les interfaces avec du vrai HTML/CSS/React et des interactions fonctionnelles.
- Les produits fictifs éventuels d'un seed doivent rester étiquetés DEMO jusqu'à import des données réelles.
- Le paiement à la livraison est le seul mode demandé pour le MVP. N'activer aucun paiement en ligne avant d'avoir choisi et testé un prestataire tunisien.
- Le logo SVG livré est une proposition de base. Vérifier la disponibilité juridique du nom ÉCLAT PARFUMS et du domaine avant impression et lancement public.
- Le budget de moins de 500 DT ne doit pas être dépensé intégralement dans la publicité : garder une réserve pour domaine, hébergement, emballage et imprévus.
