-- ÉCLAT PARFUMS — schéma de base
-- Montants en numeric(10,3) (millimes du dinar tunisien).

create type public.app_role as enum ('owner', 'admin', 'manager', 'fulfillment', 'customer');
create type public.product_status as enum ('draft', 'published', 'archived');
create type public.order_status as enum ('pending', 'confirmed', 'preparing', 'shipped', 'delivered', 'cancelled', 'failed_delivery', 'returned');
create type public.payment_status as enum ('unpaid', 'paid', 'refunded');
create type public.stock_movement_type as enum ('in', 'out', 'reservation', 'release', 'correction', 'return');
create type public.gender as enum ('femme', 'homme', 'mixte');
create type public.product_type as enum ('inspired_profile', 'original_creation');
create type public.note_type as enum ('top', 'heart', 'base');
create type public.discount_type as enum ('percent', 'fixed');
create type public.review_status as enum ('pending', 'approved', 'rejected');
create type public.product_theme as enum ('obsidian', 'amber', 'ivory', 'rose');

create or replace function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- 1. profiles -----------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  first_name text,
  last_name text,
  phone text,
  role public.app_role not null default 'customer',
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger profiles_touch before update on public.profiles for each row execute function public.touch_updated_at();

-- Chaque utilisateur Auth reçoit un profil "customer". Le rôle staff est attribué par un owner (set_user_role) ou en SQL lors du bootstrap.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id) values (new.id) on conflict do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- 2. categories ---------------------------------------------------------------
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) > 0),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  gender public.gender,
  description text,
  image_path text,
  theme public.product_theme not null default 'obsidian',
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 3. products -----------------------------------------------------------------
create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) > 0),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  sku_base text unique,
  short_description text,
  description text,
  category_id uuid references public.categories (id) on delete set null,
  gender public.gender,
  product_type public.product_type not null default 'original_creation',
  scent_family text,
  inspiration_profile text,
  status public.product_status not null default 'draft',
  is_featured boolean not null default false,
  is_demo boolean not null default false,
  theme public.product_theme not null default 'obsidian',
  seo_title text,
  seo_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index products_status_category_idx on public.products (status, category_id);
create index products_search_idx on public.products using gin (
  to_tsvector('french', coalesce(name, '') || ' ' || coalesce(short_description, '') || ' ' || coalesce(scent_family, ''))
);
create trigger products_touch before update on public.products for each row execute function public.touch_updated_at();

-- 4. variants -----------------------------------------------------------------
create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete restrict,
  volume_ml int check (volume_ml is null or volume_ml > 0),
  sku text not null unique,
  price_tnd numeric(10, 3) not null check (price_tnd > 0),
  compare_at_price_tnd numeric(10, 3) check (compare_at_price_tnd is null or compare_at_price_tnd > 0),
  stock_qty int not null default 0 check (stock_qty >= 0),
  low_stock_threshold int not null default 3 check (low_stock_threshold >= 0),
  is_default boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create index product_variants_product_idx on public.product_variants (product_id);
create unique index product_variants_one_default on public.product_variants (product_id) where is_default;

-- 5. images -------------------------------------------------------------------
create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  -- Chemin dans le bucket product-media, ou "placeholder:<theme>" pour une illustration temporaire locale.
  storage_path text not null,
  alt_text text not null default '',
  sort_order int not null default 0,
  is_primary boolean not null default false,
  created_at timestamptz not null default now()
);
create index product_images_product_idx on public.product_images (product_id, sort_order);
create unique index product_images_one_primary on public.product_images (product_id) where is_primary;

-- 6. notes --------------------------------------------------------------------
create table public.product_notes (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  note_type public.note_type not null,
  note_name text not null check (length(trim(note_name)) > 0),
  sort_order int not null default 0
);
create index product_notes_product_idx on public.product_notes (product_id);

-- 11. shipping zones ----------------------------------------------------------
create table public.shipping_zones (
  id uuid primary key default gen_random_uuid(),
  governorate text not null,
  delegation text,
  fee_tnd numeric(10, 3) not null default 0 check (fee_tnd >= 0),
  free_from_tnd numeric(10, 3) check (free_from_tnd is null or free_from_tnd > 0),
  eta_text text,
  is_active boolean not null default false,
  sort_order int not null default 0
);
create unique index shipping_zones_unique on public.shipping_zones (governorate, coalesce(delegation, ''));

-- Les 24 gouvernorats (fait géographique). Inactifs et sans frais : le propriétaire saisit les vrais tarifs.
insert into public.shipping_zones (governorate, sort_order)
select g, row_number() over () from unnest(array[
  'Ariana', 'Béja', 'Ben Arous', 'Bizerte', 'Gabès', 'Gafsa', 'Jendouba', 'Kairouan', 'Kasserine', 'Kébili',
  'Le Kef', 'Mahdia', 'La Manouba', 'Médenine', 'Monastir', 'Nabeul', 'Sfax', 'Sidi Bouzid', 'Siliana', 'Sousse',
  'Tataouine', 'Tozeur', 'Tunis', 'Zaghouan'
]) as g;

-- 12. coupons -----------------------------------------------------------------
create table public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code = upper(code) and code ~ '^[A-Z0-9_-]{3,32}$'),
  discount_type public.discount_type not null,
  discount_value numeric(10, 3) not null check (discount_value > 0),
  minimum_order_tnd numeric(10, 3) not null default 0 check (minimum_order_tnd >= 0),
  starts_at timestamptz,
  ends_at timestamptz,
  usage_limit int check (usage_limit is null or usage_limit > 0),
  used_count int not null default 0 check (used_count >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  check (discount_type <> 'percent' or discount_value <= 100),
  check (ends_at is null or starts_at is null or ends_at > starts_at)
);

-- 7. orders -------------------------------------------------------------------
create sequence public.order_number_seq start 1001;

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  idempotency_key uuid not null unique,
  customer_id uuid references auth.users (id) on delete set null,
  customer_name text not null,
  phone text not null,
  email text,
  governorate text not null,
  delegation text,
  address text not null,
  landmark text,
  customer_note text,
  subtotal_tnd numeric(10, 3) not null check (subtotal_tnd >= 0),
  shipping_fee_tnd numeric(10, 3) not null check (shipping_fee_tnd >= 0),
  discount_tnd numeric(10, 3) not null default 0 check (discount_tnd >= 0),
  total_tnd numeric(10, 3) not null check (total_tnd >= 0),
  coupon_id uuid references public.coupons (id) on delete set null,
  payment_method text not null default 'cod' check (payment_method = 'cod'),
  payment_status public.payment_status not null default 'unpaid',
  order_status public.order_status not null default 'pending',
  stock_released_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index orders_created_idx on public.orders (created_at desc);
create index orders_status_idx on public.orders (order_status);
create index orders_phone_idx on public.orders (phone);
create index orders_governorate_idx on public.orders (governorate);
create trigger orders_touch before update on public.orders for each row execute function public.touch_updated_at();

-- 8. order items --------------------------------------------------------------
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete restrict,
  variant_id uuid references public.product_variants (id) on delete restrict,
  product_name_snapshot text not null,
  sku_snapshot text not null,
  volume_snapshot int,
  unit_price_tnd numeric(10, 3) not null check (unit_price_tnd >= 0),
  quantity int not null check (quantity > 0),
  line_total_tnd numeric(10, 3) not null check (line_total_tnd >= 0)
);
create index order_items_order_idx on public.order_items (order_id);

-- 9. status history -----------------------------------------------------------
create table public.order_status_history (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  old_status public.order_status,
  new_status public.order_status not null,
  note text,
  changed_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);
create index order_status_history_order_idx on public.order_status_history (order_id, created_at);

-- 10. stock movements ---------------------------------------------------------
create table public.stock_movements (
  id uuid primary key default gen_random_uuid(),
  variant_id uuid not null references public.product_variants (id) on delete restrict,
  order_id uuid references public.orders (id) on delete set null,
  movement_type public.stock_movement_type not null,
  quantity_delta int not null check (quantity_delta <> 0),
  reason text not null check (length(trim(reason)) > 0),
  actor_id uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);
create index stock_movements_variant_idx on public.stock_movements (variant_id, created_at desc);
-- Garantit qu'une commande ne restitue le stock d'une variante qu'une seule fois.
create unique index stock_movements_single_restore on public.stock_movements (order_id, variant_id)
  where movement_type in ('release', 'return');

-- 13. coupon redemptions ------------------------------------------------------
create table public.coupon_redemptions (
  id uuid primary key default gen_random_uuid(),
  coupon_id uuid not null references public.coupons (id) on delete restrict,
  order_id uuid not null unique references public.orders (id) on delete cascade,
  customer_phone text not null,
  discount_tnd numeric(10, 3) not null check (discount_tnd >= 0),
  created_at timestamptz not null default now()
);

-- 14. settings ----------------------------------------------------------------
create table public.site_settings (
  key text primary key,
  value_json jsonb not null default '{}'::jsonb,
  is_public boolean not null default false,
  updated_by uuid references auth.users (id) on delete set null,
  updated_at timestamptz not null default now()
);
create trigger site_settings_touch before update on public.site_settings for each row execute function public.touch_updated_at();

-- Valeurs vides : aucune coordonnée inventée.
insert into public.site_settings (key, value_json, is_public) values
  ('store', '{"name":"ÉCLAT PARFUMS","tagline":"Plus qu’un parfum… une émotion ♡","phone":"","whatsapp":"","email":"","address":"","hours":"","instagram":"","facebook":"","tiktok":""}', true),
  ('announcement', '{"enabled":false,"text":""}', true),
  ('benefits', '{"enabled":false,"items":[]}', true);

-- 15. content -----------------------------------------------------------------
create table public.content_blocks (
  id uuid primary key default gen_random_uuid(),
  block_key text not null check (block_key ~ '^[a-z0-9:_-]+$'),
  title text,
  body text,
  image_path text,
  cta_label text,
  cta_url text check (cta_url is null or cta_url ~ '^(/|https://)'),
  is_active boolean not null default true,
  sort_order int not null default 0,
  updated_at timestamptz not null default now()
);
create index content_blocks_key_idx on public.content_blocks (block_key, sort_order);
create trigger content_blocks_touch before update on public.content_blocks for each row execute function public.touch_updated_at();

-- 16. reviews -----------------------------------------------------------------
create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  order_id uuid references public.orders (id) on delete set null,
  display_name text not null,
  rating int not null check (rating between 1 and 5),
  body text,
  status public.review_status not null default 'pending',
  created_at timestamptz not null default now()
);
create index reviews_product_idx on public.reviews (product_id, status);

-- 17. newsletter --------------------------------------------------------------
create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  consent_at timestamptz not null default now(),
  status text not null default 'subscribed' check (status in ('subscribed', 'unsubscribed'))
);

-- 18. audit -------------------------------------------------------------------
create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users (id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id text,
  before_json jsonb,
  after_json jsonb,
  created_at timestamptz not null default now()
);
create index audit_logs_created_idx on public.audit_logs (created_at desc);

-- Rate limiting partagé entre instances serverless.
create table public.rate_limits (
  key text primary key,
  window_start timestamptz not null default now(),
  hits int not null default 0
);
