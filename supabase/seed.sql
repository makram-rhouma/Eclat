-- =====================================================================
-- SEED DE DÉVELOPPEMENT — DONNÉES DEMO UNIQUEMENT
-- Produits, prix, stocks, notes, frais de livraison et coupon FICTIFS.
-- Ne pas charger en production : remplacer par le vrai catalogue via l'admin.
-- =====================================================================

-- Frais de livraison DEMO (le propriétaire doit saisir les vrais tarifs).
update public.shipping_zones set fee_tnd = 7.000, free_from_tnd = 100.000, eta_text = 'DEMO — 2 à 4 jours ouvrés', is_active = true;

-- Coupon DEMO
insert into public.coupons (code, discount_type, discount_value, minimum_order_tnd, usage_limit)
values ('DEMO10', 'percent', 10, 30, 100);

-- Contenu éditorial (textes issus du brief de marque)
insert into public.content_blocks (block_key, title, body, cta_label, cta_url, sort_order) values
  ('hero', 'Laissez votre parfum raconter votre histoire.', 'Des fragrances pensées pour chaque personnalité, à prix accessible, livrées partout en Tunisie.', 'Découvrir la collection', '/boutique', 0),
  ('brand_story', 'Plus qu’un parfum… une émotion', 'ÉCLAT PARFUMS réunit des créations personnelles et des inspirations olfactives indépendantes, sélectionnées pour leur caractère et leur tenue. Une parfumerie de proximité, au rendu premium.', 'À propos de la maison', '/a-propos', 0),
  ('faq', 'Comment se passe le paiement ?', 'Le paiement se fait à la livraison, en espèces, à la réception de votre colis.', null, null, 1),
  ('faq', 'Livrez-vous partout en Tunisie ?', 'Oui, nous livrons dans les gouvernorats actifs listés sur la page Livraison & retours, avec les frais affichés avant la validation de la commande.', null, null, 2),
  ('faq', 'Vos parfums sont-ils des produits de marque ?', 'Non. Nos parfums sont soit des créations ÉCLAT, soit des inspirations olfactives indépendantes. Ils ne sont ni affiliés ni associés à des marques tierces.', null, null, 3);

update public.site_settings set value_json = '{"enabled":true,"text":"DEMO — Livraison partout en Tunisie · Paiement à la livraison"}' where key = 'announcement';

-- Produits DEMO
with cat as (select slug, id from public.categories),
ins as (
  insert into public.products (name, slug, sku_base, short_description, description, category_id, gender, product_type, scent_family, inspiration_profile, is_featured, is_demo, theme, status)
  values
    ('Ambre Signature', 'ambre-signature', 'DEMO-AMB', 'Un sillage chaud et enveloppant.', 'Produit DEMO. Une création chaleureuse autour de l’ambre et des bois.', (select id from cat where slug = 'mixte'), 'mixte', 'original_creation', 'Ambré', null, true, true, 'amber', 'draft'),
    ('Bois Velours', 'bois-velours', 'DEMO-BOI', 'Boisé, profond et élégant.', 'Produit DEMO. Un boisé moderne pour le soir.', (select id from cat where slug = 'homme'), 'homme', 'inspired_profile', 'Boisé', 'Profil boisé épicé, inspiration olfactive indépendante.', true, true, 'obsidian', 'draft'),
    ('Rose Lumière', 'rose-lumiere', 'DEMO-ROS', 'Une rose lumineuse et poudrée.', 'Produit DEMO. Un floral rosé et lumineux.', (select id from cat where slug = 'femme'), 'femme', 'original_creation', 'Floral', null, true, true, 'rose', 'draft'),
    ('Néroli Éclat', 'neroli-eclat', 'DEMO-NER', 'Frais, solaire, hespéridé.', 'Produit DEMO. Une fraîcheur d’agrumes et de fleur d’oranger.', (select id from cat where slug = 'mixte'), 'mixte', 'inspired_profile', 'Hespéridé', 'Profil frais hespéridé, inspiration olfactive indépendante.', true, true, 'ivory', 'draft'),
    ('Oud Nocturne', 'oud-nocturne', 'DEMO-OUD', 'Intense et mystérieux.', 'Produit DEMO. Un oriental boisé pour les soirées.', (select id from cat where slug = 'homme'), 'homme', 'original_creation', 'Oriental', null, false, true, 'obsidian', 'draft'),
    ('Jasmin Soie', 'jasmin-soie', 'DEMO-JAS', 'Floral blanc, délicat.', 'Produit DEMO. Un jasmin soyeux et lumineux.', (select id from cat where slug = 'femme'), 'femme', 'inspired_profile', 'Floral', 'Profil floral blanc, inspiration olfactive indépendante.', false, true, 'rose', 'draft'),
    ('Coffret Découverte', 'coffret-decouverte', 'DEMO-COF', 'Trois miniatures à offrir.', 'Produit DEMO. Un coffret pour découvrir la maison.', (select id from cat where slug = 'coffrets'), null, 'original_creation', null, null, false, true, 'ivory', 'draft')
  returning id, sku_base, theme
)
insert into public.product_variants (product_id, volume_ml, sku, price_tnd, compare_at_price_tnd, stock_qty, is_default)
select id, v.vol, sku_base || '-' || v.vol, v.price, v.compare, v.stock, v.def
from ins
cross join lateral (values
  (30, 18.000, null::numeric, 12, false),
  (50, 25.000, case when sku_base = 'DEMO-ROS' then 29.000 end, 8, true)
) as v(vol, price, compare, stock, def)
where sku_base <> 'DEMO-COF'
union all
select id, null, sku_base || '-STD', 30.000, null, 2, true from ins where sku_base = 'DEMO-COF';

-- Stock initial journalisé
insert into public.stock_movements (variant_id, movement_type, quantity_delta, reason)
select id, 'in', stock_qty, 'DEMO — stock initial de démonstration' from public.product_variants where stock_qty > 0;

-- Illustrations temporaires locales (aucune photo réelle fournie).
insert into public.product_images (product_id, storage_path, alt_text, is_primary)
select id, 'placeholder:' || theme, 'Illustration temporaire du flacon ' || name, true from public.products where is_demo;

insert into public.product_notes (product_id, note_type, note_name, sort_order)
select p.id, n.t::public.note_type, n.name, n.o
from public.products p
join (values
  ('ambre-signature', 'top', 'Bergamote', 1), ('ambre-signature', 'heart', 'Ambre', 1), ('ambre-signature', 'base', 'Vanille', 1),
  ('rose-lumiere', 'top', 'Litchi', 1), ('rose-lumiere', 'heart', 'Rose', 1), ('rose-lumiere', 'base', 'Musc blanc', 1),
  ('bois-velours', 'top', 'Poivre rose', 1), ('bois-velours', 'heart', 'Cèdre', 1), ('bois-velours', 'base', 'Vétiver', 1)
) as n(slug, t, name, o) on n.slug = p.slug;

update public.products set status = 'published' where is_demo;
