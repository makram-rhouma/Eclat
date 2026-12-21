# Check-list avant ouverture

Rien de ce qui suit n'a été inventé : ces informations doivent venir de vous.

## Informations à fournir / confirmer

- [ ] Téléphone, numéro WhatsApp, email, adresse et horaires (Admin → Paramètres)
- [ ] Liens Instagram / Facebook / TikTok réels
- [ ] Frais de livraison, seuil de livraison offerte et délais **par gouvernorat** (Admin → Livraison) — le seed applique 7 DT partout, offert dès 100 DT : valeurs DEMO
- [ ] Politique de retour / échange, conditions générales, politique de confidentialité (Admin → Contenu) — à faire relire
- [ ] Textes « À propos » et FAQ
- [ ] Domaine définitif

## Catalogue

- [ ] Supprimer ou archiver les 7 produits DEMO et le coupon `DEMO10`
- [ ] Désactiver ou réécrire le bandeau d'annonce « DEMO — … »
- [ ] Pour chaque produit : vraies photos, prix, stock réel, description, notes olfactives
- [ ] Aucune mention de marque tierce présentée comme authentique

## Technique (avec votre accord)

- [ ] Projet Supabase de production créé, migrations appliquées (`npx supabase db push`, sans le seed)
- [ ] URL du site et URL de redirection `/admin/auth/callback` configurées dans Supabase Auth
- [ ] Inscriptions publiques Supabase désactivées
- [ ] Compte Propriétaire créé (`scripts/create-owner.mjs`), mot de passe long et unique
- [ ] Variables Netlify renseignées ; `SUPABASE_SERVICE_ROLE_KEY` en secret
- [ ] `RATE_LIMIT_SALT` aléatoire en production
- [ ] Optionnel : `RESEND_API_KEY` + `EMAIL_FROM` (domaine vérifié) pour les emails de confirmation
- [ ] Commande test de bout en bout sur la production, puis annulation (vérifier la restitution du stock)
- [ ] Sauvegardes Supabase activées
