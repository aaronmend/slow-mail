-- Remove test mode (replaced by the self-contained /demo page).
-- Restores schedule_queued_letters to real-time delivery only.

drop function if exists public.set_test_mode(boolean);

create or replace function public.schedule_queued_letters(p_couple uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare r record; s public.profiles; t public.profiles; km double precision;
begin
  for r in select * from public.letters
           where couple_id = p_couple and status = 'sent' and deliver_at is null loop
    select * into s from public.profiles where id = r.sender_id;
    select * into t from public.profiles where couple_id = p_couple and id <> r.sender_id limit 1;
    if t.id is null or s.lat is null or t.lat is null then continue; end if;
    km := public.distance_km(s.lat, s.lng, t.lat, t.lng);
    update public.letters set
      recipient_id = t.id,
      from_city = s.city, to_city = t.city,
      distance_km = round(km),
      deliver_at = now() + make_interval(hours => public.delivery_hours(km))
    where id = r.id;
  end loop;
end $$;
revoke execute on function public.schedule_queued_letters(uuid) from public, anon, authenticated;

drop function if exists public.travel_interval(integer, boolean);
alter table public.couples drop column if exists test_mode;
