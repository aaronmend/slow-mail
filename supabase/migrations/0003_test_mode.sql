-- Test mode: per-couple switch that makes letters travel 1 day → 1 minute.
-- Same distance maths and randomness, just compressed (1 hour of travel = 2.5 seconds).

alter table public.couples add column if not exists test_mode boolean not null default false;

create or replace function public.travel_interval(p_hours integer, p_test boolean)
returns interval language sql immutable set search_path = '' as $$
  select case when p_test then make_interval(secs => p_hours * 2.5) else make_interval(hours => p_hours) end
$$;
revoke execute on function public.travel_interval(integer, boolean) from public, anon, authenticated;

create or replace function public.schedule_queued_letters(p_couple uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare r record; s public.profiles; t public.profiles; km double precision; fast boolean;
begin
  select test_mode into fast from public.couples where id = p_couple;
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
      deliver_at = now() + public.travel_interval(public.delivery_hours(km), coalesce(fast, false))
    where id = r.id;
  end loop;
end $$;
revoke execute on function public.schedule_queued_letters(uuid) from public, anon, authenticated;

-- Turn test mode on/off for your couple. Turning it on also speeds up letters already in the mail.
create or replace function public.set_test_mode(p_on boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare mine uuid := public.my_couple_id();
begin
  if mine is null then raise exception 'not paired'; end if;
  update public.couples set test_mode = p_on where id = mine;
  if p_on then
    update public.letters
       set deliver_at = sent_at + make_interval(secs => extract(epoch from (deliver_at - sent_at)) / 1440)
     where couple_id = mine and status = 'sent' and deliver_at > now();
  end if;
end $$;
revoke execute on function public.set_test_mode(boolean) from public, anon;
grant execute on function public.set_test_mode(boolean) to authenticated;
