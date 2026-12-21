-- ÉCLAT PARFUMS — rôles, RLS, grants, logique transactionnelle (commande, stock, statuts), storage.

-- Collections confirmées par le cahier des charges.
insert into public.categories (name, slug, gender, theme, sort_order) values
  ('Femme', 'femme', 'femme', 'rose', 1),
  ('Homme', 'homme', 'homme', 'obsidian', 2),
  ('Mixte', 'mixte', 'mixte', 'amber', 3),
  ('Coffrets', 'coffrets', null, 'ivory', 4);

-- Helpers de rôle ---------------------------------------------------------------
-- security definer : lit profiles sans repasser par sa RLS (évite la récursion). Ne révèle que le rôle de l'appelant.
create or replace function public.has_role(variadic p_roles public.app_role[]) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and role = any (p_roles));
$$;

create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = '' as $$
  select public.has_role('owner'::public.app_role, 'admin', 'manager', 'fulfillment');
$$;

create or replace function public.is_catalog_editor() returns boolean
language sql stable security definer set search_path = '' as $$
  select public.has_role('owner'::public.app_role, 'admin', 'manager');
$$;

create or replace function public.is_store_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select public.has_role('owner'::public.app_role, 'admin');
$$;

-- Audit générique -------------------------------------------------------------
create or replace function public.audit_row() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_row jsonb := case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end;
begin
  insert into public.audit_logs (actor_id, action, entity_type, entity_id, before_json, after_json)
  values (
    (select auth.uid()), lower(tg_op), tg_table_name, coalesce(v_row ->> 'id', v_row ->> 'key'),
    case when tg_op in ('UPDATE', 'DELETE') then to_jsonb(old) end,
    case when tg_op in ('INSERT', 'UPDATE') then to_jsonb(new) end
  );
  return coalesce(new, old);
end $$;

create trigger audit_products after insert or update or delete on public.products for each row execute function public.audit_row();
create trigger audit_variants after insert or update or delete on public.product_variants for each row execute function public.audit_row();
create trigger audit_categories after insert or update or delete on public.categories for each row execute function public.audit_row();
create trigger audit_shipping after insert or update or delete on public.shipping_zones for each row execute function public.audit_row();
create trigger audit_coupons after insert or update or delete on public.coupons for each row execute function public.audit_row();
create trigger audit_settings after insert or update or delete on public.site_settings for each row execute function public.audit_row();
create trigger audit_content after insert or update or delete on public.content_blocks for each row execute function public.audit_row();
create trigger audit_profiles after update on public.profiles for each row execute function public.audit_row();

-- BR-01 : publication uniquement si la fiche est complète -----------------------
create or replace function public.check_product_publishable() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.status = 'published' then
    if not exists (select 1 from public.product_variants v where v.product_id = new.id and v.is_active and v.price_tnd > 0) then
      raise exception 'PRODUCT_INCOMPLETE_VARIANT' using errcode = 'P0001';
    end if;
    if not exists (select 1 from public.product_images i where i.product_id = new.id and i.is_primary) then
      raise exception 'PRODUCT_INCOMPLETE_IMAGE' using errcode = 'P0001';
    end if;
  end if;
  return new;
end $$;
create trigger products_publishable before insert or update on public.products
  for each row execute function public.check_product_publishable();

-- Rate limit partagé ----------------------------------------------------------
-- shortcut: les lignes expirées ne sont pas purgées ; ajouter un cron pg_cron si la table grossit.
create or replace function public.rate_limit_hit(p_key text, p_max int, p_window_seconds int) returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  v_hits int;
  v_expired timestamptz := now() - make_interval(secs => p_window_seconds);
begin
  insert into public.rate_limits as r (key, window_start, hits) values (p_key, now(), 1)
  on conflict (key) do update set
    hits = case when r.window_start < v_expired then 1 else r.hits + 1 end,
    window_start = case when r.window_start < v_expired then now() else r.window_start end
  returning hits into v_hits;
  return v_hits <= p_max;
end $$;

-- Totaux (coupon + livraison) — unique source de vérité ------------------------
create or replace function public.compute_order_totals(p_subtotal numeric, p_governorate text, p_coupon_code text, p_lock boolean)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_coupon public.coupons;
  v_zone public.shipping_zones;
  v_discount numeric(10, 3) := 0;
  v_fee numeric(10, 3) := 0;
  v_coupon_error text;
  v_shipping_error text;
  v_code text := upper(trim(coalesce(p_coupon_code, '')));
begin
  if v_code <> '' then
    if p_lock then
      select * into v_coupon from public.coupons c where c.code = v_code for update;
    else
      select * into v_coupon from public.coupons c where c.code = v_code;
    end if;
    if v_coupon.id is null or not v_coupon.is_active then v_coupon_error := 'COUPON_INVALID';
    elsif v_coupon.starts_at is not null and now() < v_coupon.starts_at then v_coupon_error := 'COUPON_NOT_STARTED';
    elsif v_coupon.ends_at is not null and now() > v_coupon.ends_at then v_coupon_error := 'COUPON_EXPIRED';
    elsif v_coupon.usage_limit is not null and v_coupon.used_count >= v_coupon.usage_limit then v_coupon_error := 'COUPON_EXHAUSTED';
    elsif p_subtotal < v_coupon.minimum_order_tnd then v_coupon_error := 'COUPON_MINIMUM';
    else
      v_discount := case v_coupon.discount_type
        when 'percent' then round(p_subtotal * v_coupon.discount_value / 100, 3)
        else least(v_coupon.discount_value, p_subtotal) end;
    end if;
  end if;

  if nullif(trim(coalesce(p_governorate, '')), '') is null then
    v_shipping_error := 'SHIPPING_ZONE_REQUIRED';
  else
    select * into v_zone from public.shipping_zones z
    where z.governorate = trim(p_governorate) and z.delegation is null and z.is_active;
    if v_zone.id is null then
      v_shipping_error := 'SHIPPING_ZONE_UNAVAILABLE';
    elsif v_zone.free_from_tnd is not null and p_subtotal - v_discount >= v_zone.free_from_tnd then
      v_fee := 0;
    else
      v_fee := v_zone.fee_tnd;
    end if;
  end if;

  return jsonb_build_object(
    'subtotal_tnd', p_subtotal,
    'discount_tnd', v_discount,
    'shipping_fee_tnd', v_fee,
    'total_tnd', p_subtotal - v_discount + v_fee,
    'coupon_id', case when v_coupon_error is null then v_coupon.id end,
    'coupon_code', case when v_coupon_error is null and v_code <> '' then v_code end,
    'coupon_error', v_coupon_error,
    'coupon_minimum_tnd', case when v_coupon_error = 'COUPON_MINIMUM' then v_coupon.minimum_order_tnd end,
    'shipping_error', v_shipping_error,
    'free_from_tnd', v_zone.free_from_tnd,
    'eta_text', v_zone.eta_text
  );
end $$;

-- Normalise une liste {variant_id, quantity} (fusion des doublons).
create or replace function public.normalize_cart_items(p_items jsonb) returns jsonb
language plpgsql immutable set search_path = '' as $$
declare
  v_out jsonb;
begin
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'EMPTY_CART' using errcode = 'P0001';
  end if;
  if jsonb_array_length(p_items) > 30 then
    raise exception 'TOO_MANY_LINES' using errcode = 'P0001';
  end if;
  select coalesce(jsonb_agg(jsonb_build_object('variant_id', variant_id, 'quantity', quantity) order by variant_id), '[]'::jsonb)
  into v_out
  from (
    select (e ->> 'variant_id')::uuid as variant_id, sum((e ->> 'quantity')::int) as quantity
    from jsonb_array_elements(p_items) e group by 1
  ) s;
  if exists (select 1 from jsonb_array_elements(v_out) x where (x ->> 'quantity')::int not between 1 and 20) then
    raise exception 'INVALID_QUANTITY' using errcode = 'P0001';
  end if;
  return v_out;
end $$;

-- Devis panier (lecture, sans verrou) -----------------------------------------
create or replace function public.quote_cart(p_items jsonb, p_governorate text, p_coupon_code text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_req jsonb := public.normalize_cart_items(p_items);
  v_lines jsonb;
  v_subtotal numeric(10, 3);
begin
  select
    coalesce(jsonb_agg(jsonb_build_object(
      'variant_id', x.variant_id,
      'quantity', x.quantity,
      'available', coalesce(v.is_active and p.status = 'published', false),
      'stock_qty', coalesce(v.stock_qty, 0),
      'unit_price_tnd', v.price_tnd,
      'compare_at_price_tnd', v.compare_at_price_tnd,
      'line_total_tnd', v.price_tnd * x.quantity,
      'product_name', p.name,
      'product_slug', p.slug,
      'theme', p.theme,
      'volume_ml', v.volume_ml,
      'sku', v.sku,
      'image_path', (select i.storage_path from public.product_images i where i.product_id = p.id and i.is_primary limit 1)
    )), '[]'::jsonb),
    coalesce(sum(v.price_tnd * x.quantity) filter (where v.is_active and p.status = 'published' and v.stock_qty >= x.quantity), 0)
  into v_lines, v_subtotal
  from jsonb_to_recordset(v_req) as x(variant_id uuid, quantity int)
  left join public.product_variants v on v.id = x.variant_id
  left join public.products p on p.id = v.product_id;

  return jsonb_build_object('lines', v_lines) || public.compute_order_totals(v_subtotal, p_governorate, p_coupon_code, false);
end $$;

-- Création de commande invitée COD : atomique, idempotente ----------------------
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

  insert into public.order_items (order_id, product_id, variant_id, product_name_snapshot, sku_snapshot, volume_snapshot, unit_price_tnd, quantity, line_total_tnd)
  select v_order_id, p.id, v.id, p.name, v.sku, v.volume_ml, v.price_tnd, x.quantity, v.price_tnd * x.quantity
  from jsonb_to_recordset(v_req) as x(variant_id uuid, quantity int)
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

-- Transitions de statut -------------------------------------------------------
create or replace function public.allowed_order_transitions(p_status public.order_status) returns public.order_status[]
language sql immutable set search_path = '' as $$
  select case p_status
    when 'pending' then array['confirmed', 'cancelled']::public.order_status[]
    when 'confirmed' then array['preparing', 'cancelled']::public.order_status[]
    when 'preparing' then array['shipped', 'cancelled']::public.order_status[]
    when 'shipped' then array['delivered', 'failed_delivery', 'returned']::public.order_status[]
    when 'delivered' then array['returned']::public.order_status[]
    when 'failed_delivery' then array['returned']::public.order_status[]
    else array[]::public.order_status[]
  end;
$$;

create or replace function public.set_order_status(p_order_id uuid, p_status public.order_status, p_note text default null)
returns public.order_status
language plpgsql security definer set search_path = '' as $$
declare
  v_order public.orders;
begin
  if not public.is_staff() then raise exception 'FORBIDDEN' using errcode = '42501'; end if;
  if p_status = 'cancelled' and not public.is_catalog_editor() then raise exception 'FORBIDDEN' using errcode = '42501'; end if;

  select * into v_order from public.orders where id = p_order_id for update;
  if not found then raise exception 'ORDER_NOT_FOUND' using errcode = 'P0001'; end if;
  if not (p_status = any (public.allowed_order_transitions(v_order.order_status))) then
    raise exception 'INVALID_TRANSITION' using errcode = 'P0001';
  end if;

  update public.orders set
    order_status = p_status,
    payment_status = case when p_status = 'delivered' then 'paid'::public.payment_status else payment_status end
  where id = p_order_id;

  insert into public.order_status_history (order_id, old_status, new_status, note, changed_by)
  values (p_order_id, v_order.order_status, p_status, nullif(trim(coalesce(p_note, '')), ''), (select auth.uid()));

  -- BR-06 : restitution unique (stock_released_at + index unique sur les mouvements).
  if p_status in ('cancelled', 'failed_delivery', 'returned') and v_order.stock_released_at is null then
    update public.product_variants v set stock_qty = v.stock_qty + oi.quantity
    from public.order_items oi where oi.order_id = p_order_id and v.id = oi.variant_id;

    insert into public.stock_movements (variant_id, order_id, movement_type, quantity_delta, reason, actor_id)
    select oi.variant_id, p_order_id,
      case when p_status = 'returned' then 'return'::public.stock_movement_type else 'release'::public.stock_movement_type end,
      oi.quantity, 'Restitution — commande ' || v_order.order_number || ' (' || p_status || ')', (select auth.uid())
    from public.order_items oi where oi.order_id = p_order_id and oi.variant_id is not null;

    update public.orders set stock_released_at = now() where id = p_order_id;
  end if;

  insert into public.audit_logs (actor_id, action, entity_type, entity_id, before_json, after_json)
  values ((select auth.uid()), 'status_change', 'orders', p_order_id::text,
    jsonb_build_object('order_status', v_order.order_status), jsonb_build_object('order_status', p_status));

  return p_status;
end $$;

-- Ajustement de stock manuel, toujours motivé ---------------------------------
create or replace function public.adjust_stock(p_variant_id uuid, p_delta int, p_reason text, p_type public.stock_movement_type default 'correction')
returns int
language plpgsql security definer set search_path = '' as $$
declare
  v_qty int;
begin
  if not public.is_staff() then raise exception 'FORBIDDEN' using errcode = '42501'; end if;
  if p_type not in ('in', 'out', 'correction', 'return') then raise exception 'INVALID_MOVEMENT_TYPE' using errcode = 'P0001'; end if;
  if coalesce(p_delta, 0) = 0 then raise exception 'INVALID_DELTA' using errcode = 'P0001'; end if;
  if length(trim(coalesce(p_reason, ''))) < 3 then raise exception 'REASON_REQUIRED' using errcode = 'P0001'; end if;

  select stock_qty + p_delta into v_qty from public.product_variants where id = p_variant_id for update;
  if not found then raise exception 'VARIANT_NOT_FOUND' using errcode = 'P0001'; end if;
  if v_qty < 0 then raise exception 'NEGATIVE_STOCK' using errcode = 'P0001'; end if;

  update public.product_variants set stock_qty = v_qty where id = p_variant_id;
  insert into public.stock_movements (variant_id, movement_type, quantity_delta, reason, actor_id)
  values (p_variant_id, p_type, p_delta, trim(p_reason), (select auth.uid()));
  return v_qty;
end $$;

-- Gestion des rôles : owner uniquement ----------------------------------------
create or replace function public.set_user_role(p_user_id uuid, p_role public.app_role) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.has_role('owner') then raise exception 'FORBIDDEN' using errcode = '42501'; end if;
  if p_user_id = (select auth.uid()) then raise exception 'CANNOT_CHANGE_OWN_ROLE' using errcode = 'P0001'; end if;
  update public.profiles set role = p_role where id = p_user_id;
  if not found then raise exception 'USER_NOT_FOUND' using errcode = 'P0001'; end if;
end $$;

-- Suivi public : référence + téléphone, données non sensibles uniquement ---------
create or replace function public.track_order(p_reference text, p_phone text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'reference', o.order_number,
    'status', o.order_status,
    'created_at', o.created_at,
    'total_tnd', o.total_tnd,
    'item_count', (select sum(quantity) from public.order_items oi where oi.order_id = o.id),
    'history', (select jsonb_agg(jsonb_build_object('status', h.new_status, 'at', h.created_at) order by h.created_at)
                from public.order_status_history h where h.order_id = o.id)
  )
  from public.orders o
  where o.order_number = upper(trim(p_reference)) and o.phone = p_phone;
$$;

-- Récapitulatif de confirmation (sans adresse ni téléphone).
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
               'quantity', oi.quantity, 'line_total_tnd', oi.line_total_tnd)) from public.order_items oi where oi.order_id = o.id)
  )
  from public.orders o where o.order_number = p_reference;
$$;

-- Vue clients (agrégée par téléphone, commandes invitées) -----------------------
create view public.customer_summaries with (security_invoker = true) as
select
  o.phone,
  (array_agg(o.customer_name order by o.created_at desc))[1] as customer_name,
  (array_agg(o.email order by o.created_at desc) filter (where o.email is not null))[1] as email,
  (array_agg(o.governorate order by o.created_at desc))[1] as governorate,
  count(*)::int as orders_count,
  count(*) filter (where o.order_status = 'delivered')::int as delivered_count,
  coalesce(sum(o.total_tnd) filter (where o.order_status = 'delivered'), 0) as delivered_total_tnd,
  max(o.created_at) as last_order_at
from public.orders o
group by o.phone;

-- RLS -------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.product_images enable row level security;
alter table public.product_notes enable row level security;
alter table public.shipping_zones enable row level security;
alter table public.coupons enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_status_history enable row level security;
alter table public.stock_movements enable row level security;
alter table public.coupon_redemptions enable row level security;
alter table public.site_settings enable row level security;
alter table public.content_blocks enable row level security;
alter table public.reviews enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.audit_logs enable row level security;
alter table public.rate_limits enable row level security;

-- Catalogue public
create policy categories_read on public.categories for select to anon, authenticated
  using (is_active or (select public.is_staff()));
create policy categories_write on public.categories for all to authenticated
  using ((select public.is_catalog_editor())) with check ((select public.is_catalog_editor()));

create policy products_read on public.products for select to anon, authenticated
  using (status = 'published' or (select public.is_staff()));
create policy products_insert on public.products for insert to authenticated with check ((select public.is_catalog_editor()));
create policy products_update on public.products for update to authenticated
  using ((select public.is_catalog_editor())) with check ((select public.is_catalog_editor()));

create policy variants_read on public.product_variants for select to anon, authenticated
  using ((select public.is_staff()) or (is_active and exists (
    select 1 from public.products p where p.id = product_id and p.status = 'published')));
create policy variants_write on public.product_variants for all to authenticated
  using ((select public.is_catalog_editor())) with check ((select public.is_catalog_editor()));

create policy images_read on public.product_images for select to anon, authenticated
  using ((select public.is_staff()) or exists (select 1 from public.products p where p.id = product_id and p.status = 'published'));
create policy images_write on public.product_images for all to authenticated
  using ((select public.is_catalog_editor())) with check ((select public.is_catalog_editor()));

create policy notes_read on public.product_notes for select to anon, authenticated
  using ((select public.is_staff()) or exists (select 1 from public.products p where p.id = product_id and p.status = 'published'));
create policy notes_write on public.product_notes for all to authenticated
  using ((select public.is_catalog_editor())) with check ((select public.is_catalog_editor()));

create policy shipping_read on public.shipping_zones for select to anon, authenticated
  using (is_active or (select public.is_staff()));
create policy shipping_write on public.shipping_zones for all to authenticated
  using ((select public.is_catalog_editor())) with check ((select public.is_catalog_editor()));

create policy settings_read on public.site_settings for select to anon, authenticated
  using (is_public or (select public.is_store_admin()));
create policy settings_write on public.site_settings for all to authenticated
  using ((select public.is_store_admin())) with check ((select public.is_store_admin()));

create policy content_read on public.content_blocks for select to anon, authenticated
  using (is_active or (select public.is_staff()));
create policy content_write on public.content_blocks for all to authenticated
  using ((select public.is_catalog_editor())) with check ((select public.is_catalog_editor()));

create policy reviews_read on public.reviews for select to anon, authenticated
  using (status = 'approved' or (select public.is_catalog_editor()));
create policy reviews_moderate on public.reviews for update to authenticated
  using ((select public.is_catalog_editor())) with check ((select public.is_catalog_editor()));

-- Données internes
create policy coupons_staff on public.coupons for all to authenticated
  using ((select public.is_catalog_editor())) with check ((select public.is_catalog_editor()));
create policy redemptions_staff on public.coupon_redemptions for select to authenticated
  using ((select public.is_catalog_editor()));

create policy orders_read on public.orders for select to authenticated
  using ((select public.is_staff()) or customer_id = (select auth.uid()));
create policy order_items_read on public.order_items for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id));
create policy order_history_read on public.order_status_history for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id));

create policy stock_movements_read on public.stock_movements for select to authenticated
  using ((select public.is_staff()));

create policy profiles_read on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_store_admin()));
create policy profiles_update_self on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy newsletter_staff on public.newsletter_subscribers for select to authenticated
  using ((select public.is_catalog_editor()));

create policy audit_read on public.audit_logs for select to authenticated
  using ((select public.is_store_admin()));

-- Grants minimaux (les policies ne remplacent pas les grants) ------------------
revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;

grant select on public.categories, public.products, public.product_variants, public.product_images, public.product_notes,
  public.shipping_zones, public.site_settings, public.content_blocks, public.reviews to anon, authenticated;

grant insert, update, delete on public.categories, public.product_images, public.product_notes, public.shipping_zones,
  public.content_blocks, public.coupons to authenticated;
grant insert, update on public.products, public.site_settings to authenticated;
-- stock_qty n'est modifiable que via adjust_stock / commandes.
grant insert (id, product_id, volume_ml, sku, price_tnd, compare_at_price_tnd, low_stock_threshold, is_default, is_active)
  on public.product_variants to authenticated;
grant update (volume_ml, sku, price_tnd, compare_at_price_tnd, low_stock_threshold, is_default, is_active)
  on public.product_variants to authenticated;
grant delete on public.product_variants to authenticated;
grant update (status) on public.reviews to authenticated;
grant select on public.coupons, public.coupon_redemptions, public.orders, public.order_items, public.order_status_history,
  public.stock_movements, public.profiles, public.newsletter_subscribers, public.audit_logs, public.customer_summaries to authenticated;
-- Le rôle n'est jamais modifiable par l'utilisateur lui-même (set_user_role, owner uniquement).
grant update (first_name, last_name, phone, avatar_url) on public.profiles to authenticated;

grant execute on function public.has_role(public.app_role[]), public.is_staff(), public.is_catalog_editor(), public.is_store_admin()
  to anon, authenticated;
grant execute on function public.set_order_status(uuid, public.order_status, text), public.adjust_stock(uuid, int, text, public.stock_movement_type),
  public.set_user_role(uuid, public.app_role), public.allowed_order_transitions(public.order_status) to authenticated;
-- Fonctions serveur (clé service role uniquement).
grant execute on function public.place_guest_order(jsonb), public.quote_cart(jsonb, text, text), public.track_order(text, text),
  public.order_confirmation(text), public.rate_limit_hit(text, int, int), public.compute_order_totals(numeric, text, text, boolean),
  public.normalize_cart_items(jsonb) to service_role;

-- Storage ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-media', 'product-media', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
on conflict (id) do nothing;

create policy product_media_read on storage.objects for select to authenticated
  using (bucket_id = 'product-media' and (select public.is_catalog_editor()));
create policy product_media_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'product-media' and (select public.is_catalog_editor()));
create policy product_media_update on storage.objects for update to authenticated
  using (bucket_id = 'product-media' and (select public.is_catalog_editor()))
  with check (bucket_id = 'product-media' and (select public.is_catalog_editor()));
create policy product_media_delete on storage.objects for delete to authenticated
  using (bucket_id = 'product-media' and (select public.is_catalog_editor()));
