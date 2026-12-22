-- Tests base de données : npx supabase test db  (tout est annulé par le rollback final)
begin;
create extension if not exists pgtap with schema extensions;
select plan(34);

-- Utilisateurs de test --------------------------------------------------------
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'owner@test.local'),
  ('00000000-0000-0000-0000-00000000000b', 'fulfil@test.local'),
  ('00000000-0000-0000-0000-00000000000c', 'customer-a@test.local'),
  ('00000000-0000-0000-0000-00000000000d', 'customer-b@test.local');
update public.profiles set role = 'owner' where id = '00000000-0000-0000-0000-00000000000a';
update public.profiles set role = 'fulfillment' where id = '00000000-0000-0000-0000-00000000000b';

create function pg_temp.login(uid uuid) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
  set local role authenticated;
$$;
create function pg_temp.vid(p_sku text) returns uuid language sql as $$ select id from public.product_variants where sku = p_sku $$;
create function pg_temp.order_json(p_key uuid, p_sku text, p_qty int, p_phone text default '22123456') returns jsonb language sql as $$
  select jsonb_build_object('idempotency_key', p_key, 'customer_name', 'Client Test', 'phone', p_phone,
    'governorate', 'Tunis', 'address', '12 rue de Test, Tunis', 'items', jsonb_build_array(jsonb_build_object('variant_id', pg_temp.vid(p_sku), 'quantity', p_qty)));
$$;
grant execute on all functions in schema pg_temp to anon, authenticated, service_role;

-- Checkout (service_role uniquement) ------------------------------------------
set local role service_role;
select is((public.place_guest_order(pg_temp.order_json('11111111-1111-1111-1111-111111111111', 'DEMO-COF-STD', 1)) ->> 'duplicate')::boolean, false, 'commande COD créée');
select is((public.place_guest_order(pg_temp.order_json('11111111-1111-1111-1111-111111111111', 'DEMO-COF-STD', 1)) ->> 'duplicate')::boolean, true, 'double soumission = même commande');
select is((select count(*)::int from public.orders where idempotency_key = '11111111-1111-1111-1111-111111111111'), 1, 'une seule commande pour la clé');
select is((select stock_qty from public.product_variants where sku = 'DEMO-COF-STD'), 1, 'stock décrémenté une seule fois');
select throws_like($$ select public.place_guest_order(pg_temp.order_json(gen_random_uuid(), 'DEMO-COF-STD', 5, '55123456')) $$, '%INSUFFICIENT_STOCK%', 'stock insuffisant refusé');
select is((select stock_qty from public.product_variants where sku = 'DEMO-COF-STD'), 1, 'stock inchangé après refus');
select throws_like($$ select public.place_guest_order(pg_temp.order_json(gen_random_uuid(), 'DEMO-AMB-50', 1, '12345678')) $$, '%INVALID_PHONE%', 'téléphone invalide refusé');
select throws_like($$ select public.place_guest_order(pg_temp.order_json(gen_random_uuid(), 'DEMO-AMB-50', 21, '55123456')) $$, '%INVALID_QUANTITY%', 'quantité hors bornes refusée');
select throws_like($$ select public.place_guest_order(pg_temp.order_json(gen_random_uuid(), 'DEMO-AMB-50', 1, '55123456') || '{"coupon_code":"NOPE"}') $$, '%COUPON_INVALID%', 'coupon inconnu refusé');
select throws_like($$ select public.place_guest_order(pg_temp.order_json(gen_random_uuid(), 'DEMO-AMB-50', 1, '55123456') || '{"coupon_code":"DEMO10"}') $$, '%COUPON_MINIMUM%', 'minimum du coupon contrôlé');
select is((public.quote_cart(jsonb_build_array(jsonb_build_object('variant_id', pg_temp.vid('DEMO-AMB-50'), 'quantity', 2)), 'Tunis', 'DEMO10') ->> 'total_tnd')::numeric, 52.000::numeric, 'devis : 50 DT - 10 % + 7 DT de livraison');
-- 3 commandes / 10 min / téléphone
select public.place_guest_order(pg_temp.order_json(gen_random_uuid(), 'DEMO-AMB-30', 1));
select public.place_guest_order(pg_temp.order_json(gen_random_uuid(), 'DEMO-AMB-30', 1));
select throws_like($$ select public.place_guest_order(pg_temp.order_json(gen_random_uuid(), 'DEMO-AMB-30', 1)) $$, '%TOO_MANY_ORDERS%', 'limite de commandes par téléphone');
reset role;

-- Accès anonyme ---------------------------------------------------------------
set local role anon;
select is((select count(*)::int from public.products where status <> 'published'), 0, 'anon : seuls les produits publiés');
select throws_ok($$ select * from public.orders $$, '42501', null, 'anon : commandes interdites');
select throws_ok($$ select * from public.profiles $$, '42501', null, 'anon : profils interdits');
select throws_ok($$ select * from public.audit_logs $$, '42501', null, 'anon : journal d’audit interdit');
select throws_ok($$ select public.place_guest_order('{}'::jsonb) $$, '42501', null, 'anon : checkout direct interdit (passe par le serveur)');
select throws_ok($$ update public.product_variants set stock_qty = 999 $$, '42501', null, 'anon : stock non modifiable');
select throws_ok($$ insert into storage.objects (bucket_id, name) values ('product-media', 'x.png') $$, '42501', null, 'anon : upload interdit');
reset role;

-- Clients ---------------------------------------------------------------------
select pg_temp.login('00000000-0000-0000-0000-00000000000c');
select is((select count(*)::int from public.profiles), 1, 'client A : ne voit que son profil');
select throws_ok($$ update public.profiles set role = 'owner' where id = '00000000-0000-0000-0000-00000000000c' $$, '42501', null, 'client A : ne peut pas s’attribuer un rôle');
select is((select count(*)::int from public.orders), 0, 'client A : ne voit pas les commandes invitées');
select throws_ok($$ select public.adjust_stock(pg_temp.vid('DEMO-AMB-50'), 5, 'test') $$, '42501', null, 'client : ajustement de stock interdit');
reset role;

-- Équipe ----------------------------------------------------------------------
select pg_temp.login('00000000-0000-0000-0000-00000000000b');
select throws_ok($$ select public.set_order_status((select id from public.orders where idempotency_key = '11111111-1111-1111-1111-111111111111'), 'cancelled') $$, '42501', null, 'logistique : annulation interdite');
select is(public.set_order_status((select id from public.orders where idempotency_key = '11111111-1111-1111-1111-111111111111'), 'confirmed'), 'confirmed'::public.order_status, 'logistique : confirmation autorisée');
reset role;

select pg_temp.login('00000000-0000-0000-0000-00000000000a');
select public.set_order_status((select id from public.orders where idempotency_key = '11111111-1111-1111-1111-111111111111'), 'cancelled');
select is((select stock_qty from public.product_variants where sku = 'DEMO-COF-STD'), 2, 'annulation : stock restitué');
select throws_like($$ select public.set_order_status((select id from public.orders where idempotency_key = '11111111-1111-1111-1111-111111111111'), 'returned') $$, '%INVALID_TRANSITION%', 'transition invalide refusée');
reset role;
select is((select count(*)::int from public.stock_movements m join public.orders o on o.id = m.order_id where o.idempotency_key = '11111111-1111-1111-1111-111111111111' and m.movement_type in ('release', 'return')), 1, 'restitution enregistrée une seule fois');

-- Couleur de flacon : une ligne par (variante, couleur), stock décompté par variante -----
select lives_ok($$ select public.place_guest_order(jsonb_build_object(
  'idempotency_key', '22222222-2222-2222-2222-222222222222', 'customer_name', 'Client Couleur', 'phone', '98123456',
  'governorate', 'Tunis', 'address', '12 rue des Tests, Tunis',
  'items', jsonb_build_array(
    jsonb_build_object('variant_id', pg_temp.vid('DEMO-AMB-50'), 'quantity', 1, 'bottle_color', 'emerald'),
    jsonb_build_object('variant_id', pg_temp.vid('DEMO-AMB-50'), 'quantity', 2, 'bottle_color', 'rose')))) $$, 'commande avec deux couleurs');
select results_eq(
  $$ select oi.bottle_color, oi.quantity from public.order_items oi join public.orders o on o.id = oi.order_id
     where o.idempotency_key = '22222222-2222-2222-2222-222222222222' order by oi.bottle_color $$,
  $$ values ('emerald'::text, 1), ('rose'::text, 2) $$, 'lignes séparées par couleur');
select throws_ok($$ insert into public.order_items (order_id, product_name_snapshot, sku_snapshot, unit_price_tnd, quantity, line_total_tnd, bottle_color)
  select id, 'x', 'x', 1, 1, 1, 'fuchsia' from public.orders limit 1 $$, '23514', null, 'couleur hors liste refusée');

-- Code « livraison offerte » ------------------------------------------------
insert into public.coupons (code, discount_type, discount_value, free_shipping) values ('LIVRAISON', 'fixed', 0, true);
select is((public.compute_order_totals(50, 'Tunis', 'LIVRAISON', false) ->> 'shipping_fee_tnd')::numeric, 0::numeric, 'code livraison offerte : frais à 0');
select is((public.compute_order_totals(50, 'Tunis', '', false) ->> 'shipping_fee_tnd')::numeric, 7::numeric, 'sans code : frais de la zone');
select throws_ok($$ insert into public.coupons (code, discount_type, discount_value) values ('VIDE', 'fixed', 0) $$, '23514', null, 'code sans avantage refusé');

select * from finish();
rollback;
