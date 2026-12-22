-- Code promo « livraison offerte » : option par code, cumulable avec la remise (qui peut alors valoir 0).
alter table public.coupons add column free_shipping boolean not null default false;
alter table public.coupons drop constraint coupons_discount_value_check;
alter table public.coupons add constraint coupons_discount_value_check check (discount_value >= 0);
alter table public.coupons add constraint coupons_has_benefit check (discount_value > 0 or free_shipping);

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
    elsif v_coupon.id is not null and v_coupon_error is null and v_coupon.free_shipping then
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
