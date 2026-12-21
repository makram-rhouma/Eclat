-- Couleur de flacon choisie par le client (personnalisation), conservée sur chaque ligne de commande.
-- Liste à garder alignée avec src/lib/bottle.ts (BOTTLE_COLOR_KEYS).
alter table public.order_items
  add column bottle_color text check (bottle_color in ('obsidian', 'amber', 'ivory', 'rose', 'emerald', 'sapphire'));

-- place_guest_order : identique à 20261221000002, sauf l'insertion des lignes, désormais
-- une par (variante, couleur). Stock, prix et contrôles restent calculés par variante.
create or replace function public.place_guest_order(p_order jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_key uuid := (p_order ->> 'idempotency_key')::uuid;
  v_phone text := p_order ->> 'phone';
  v_existing public.orders;
  v_req jsonb;
  v_line record;
  v_short jsonb := '[]'::jsonb;
  v_subtotal numeric(10, 3) := 0;
  v_totals jsonb;
  v_order_id uuid;
  v_number text;
begin
  if v_key is null then raise exception 'MISSING_IDEMPOTENCY_KEY' using errcode = 'P0001'; end if;
  -- Sérialise les doubles soumissions d'une même clé.
  perform pg_advisory_xact_lock(hashtextextended(v_key::text, 0));
  select * into v_existing from public.orders where idempotency_key = v_key;
  if found then
    return jsonb_build_object('reference', v_existing.order_number, 'total_tnd', v_existing.total_tnd, 'duplicate', true);
  end if;

  if coalesce(v_phone, '') !~ '^[2-9][0-9]{7}$' then raise exception 'INVALID_PHONE' using errcode = 'P0001'; end if;
  if length(trim(coalesce(p_order ->> 'customer_name', ''))) < 3 then raise exception 'INVALID_NAME' using errcode = 'P0001'; end if;
  if length(trim(coalesce(p_order ->> 'address', ''))) < 8 then raise exception 'INVALID_ADDRESS' using errcode = 'P0001'; end if;
  if (select count(*) from public.orders o where o.phone = v_phone and o.created_at > now() - interval '10 minutes') >= 3 then
    raise exception 'TOO_MANY_ORDERS' using errcode = 'P0001';
  end if;

  v_req := public.normalize_cart_items(p_order -> 'items');

  -- Verrouille les variantes dans un ordre stable (évite les deadlocks, empêche la double vente de la dernière unité).
  perform 1 from public.product_variants v
  where v.id in (select (x ->> 'variant_id')::uuid from jsonb_array_elements(v_req) x)
  order by v.id for update;

  for v_line in
    select x.variant_id, x.quantity, v.stock_qty, v.price_tnd, p.name as product_name,
           coalesce(v.is_active and p.status = 'published', false) as sellable
    from jsonb_to_recordset(v_req) as x(variant_id uuid, quantity int)
    left join public.product_variants v on v.id = x.variant_id
    left join public.products p on p.id = v.product_id
  loop
    if not v_line.sellable then
      raise exception 'PRODUCT_UNAVAILABLE' using errcode = 'P0001', detail = coalesce(v_line.product_name, '');
    end if;
    if v_line.stock_qty < v_line.quantity then
      v_short := v_short || jsonb_build_object('variant_id', v_line.variant_id, 'name', v_line.product_name, 'available', v_line.stock_qty);
    end if;
    v_subtotal := v_subtotal + v_line.price_tnd * v_line.quantity;
  end loop;

  if jsonb_array_length(v_short) > 0 then
    raise exception 'INSUFFICIENT_STOCK' using errcode = 'P0001', detail = v_short::text;
  end if;

  v_totals := public.compute_order_totals(v_subtotal, p_order ->> 'governorate', p_order ->> 'coupon_code', true);
  if v_totals ->> 'coupon_error' is not null then
    raise exception '%', v_totals ->> 'coupon_error' using errcode = 'P0001';
  end if;
  if v_totals ->> 'shipping_error' is not null then
    raise exception '%', v_totals ->> 'shipping_error' using errcode = 'P0001';
  end if;

  v_number := 'EC' || to_char(now() at time zone 'Africa/Tunis', 'YYMMDD') || '-' || nextval('public.order_number_seq');

  insert into public.orders (
    order_number, idempotency_key, customer_name, phone, email, governorate, delegation, address, landmark, customer_note,
    subtotal_tnd, shipping_fee_tnd, discount_tnd, total_tnd, coupon_id
  ) values (
    v_number, v_key, trim(p_order ->> 'customer_name'), v_phone, nullif(trim(coalesce(p_order ->> 'email', '')), ''),
    trim(p_order ->> 'governorate'), nullif(trim(coalesce(p_order ->> 'delegation', '')), ''), trim(p_order ->> 'address'),
    nullif(trim(coalesce(p_order ->> 'landmark', '')), ''), nullif(trim(coalesce(p_order ->> 'customer_note', '')), ''),
    v_subtotal, (v_totals ->> 'shipping_fee_tnd')::numeric, (v_totals ->> 'discount_tnd')::numeric,
    (v_totals ->> 'total_tnd')::numeric, (v_totals ->> 'coupon_id')::uuid
  ) returning id into v_order_id;

  -- Une ligne par (variante, couleur) ; la somme par variante a déjà été validée (1..20) par normalize_cart_items.
  insert into public.order_items (order_id, product_id, variant_id, product_name_snapshot, sku_snapshot, volume_snapshot, unit_price_tnd, quantity, line_total_tnd, bottle_color)
  select v_order_id, p.id, v.id, p.name, v.sku, v.volume_ml, v.price_tnd, x.quantity, v.price_tnd * x.quantity, x.bottle_color
  from (
    select (e ->> 'variant_id')::uuid as variant_id, nullif(e ->> 'bottle_color', '') as bottle_color, sum((e ->> 'quantity')::int)::int as quantity
    from jsonb_array_elements(p_order -> 'items') e group by 1, 2
  ) x
  join public.product_variants v on v.id = x.variant_id
  join public.products p on p.id = v.product_id;

  update public.product_variants v set stock_qty = v.stock_qty - x.quantity
  from jsonb_to_recordset(v_req) as x(variant_id uuid, quantity int)
  where v.id = x.variant_id;

  insert into public.stock_movements (variant_id, order_id, movement_type, quantity_delta, reason)
  select x.variant_id, v_order_id, 'reservation', -x.quantity, 'Commande ' || v_number
  from jsonb_to_recordset(v_req) as x(variant_id uuid, quantity int);

  insert into public.order_status_history (order_id, old_status, new_status, note)
  values (v_order_id, null, 'pending', 'Commande reçue (paiement à la livraison)');

  if v_totals ->> 'coupon_id' is not null then
    update public.coupons set used_count = used_count + 1 where id = (v_totals ->> 'coupon_id')::uuid;
    insert into public.coupon_redemptions (coupon_id, order_id, customer_phone, discount_tnd)
    values ((v_totals ->> 'coupon_id')::uuid, v_order_id, v_phone, (v_totals ->> 'discount_tnd')::numeric);
  end if;

  return jsonb_build_object('reference', v_number, 'total_tnd', v_totals -> 'total_tnd', 'duplicate', false);
end $$;

create or replace function public.order_confirmation(p_reference text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'reference', o.order_number,
    'customer_first_name', split_part(o.customer_name, ' ', 1),
    'governorate', o.governorate,
    'subtotal_tnd', o.subtotal_tnd,
    'discount_tnd', o.discount_tnd,
    'shipping_fee_tnd', o.shipping_fee_tnd,
    'total_tnd', o.total_tnd,
    'items', (select jsonb_agg(jsonb_build_object('name', oi.product_name_snapshot, 'volume_ml', oi.volume_snapshot,
               'quantity', oi.quantity, 'line_total_tnd', oi.line_total_tnd, 'bottle_color', oi.bottle_color)) from public.order_items oi where oi.order_id = o.id)
  )
  from public.orders o where o.order_number = p_reference;
$$;
