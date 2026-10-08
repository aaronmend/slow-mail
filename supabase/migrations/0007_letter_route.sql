-- Journey map: remember where each letter started and where it's going,
-- so its route stays the same even if someone changes their location later.

alter table public.letters
  add column if not exists from_lat double precision,
  add column if not exists from_lng double precision,
  add column if not exists to_lat double precision,
  add column if not exists to_lng double precision;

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
      from_lat = s.lat, from_lng = s.lng,
      to_lat = t.lat, to_lng = t.lng,
      distance_km = round(km),
      deliver_at = now() + make_interval(hours => public.delivery_hours(km))
    where id = r.id;
  end loop;
end $$;
revoke execute on function public.schedule_queued_letters(uuid) from public, anon, authenticated;

-- Letters sent before this change: use the current locations.
update public.letters l set
  from_lat = s.lat, from_lng = s.lng,
  to_lat = t.lat, to_lng = t.lng
from public.profiles s, public.profiles t
where l.status = 'sent' and l.from_lat is null
  and s.id = l.sender_id and t.id = l.recipient_id;
