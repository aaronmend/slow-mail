-- ─────────────────────────────────────────────────────────────
-- Slow Mail · initial schema
-- couples ← profiles (2 per couple) ← letters
-- Delivery time is computed in the database so the browser can't cheat it.
-- ─────────────────────────────────────────────────────────────

create table public.couples (
  id uuid primary key default gen_random_uuid(),
  invite_code text not null unique,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  paired_at timestamptz
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text check (display_name is null or char_length(display_name) between 1 and 40),
  city text,
  region text,
  country text,
  lat double precision check (lat is null or lat between -90 and 90),
  lng double precision check (lng is null or lng between -180 and 180),
  couple_id uuid references public.couples(id) on delete set null,
  notify_email boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index profiles_couple_id_idx on public.profiles(couple_id);

create table public.letters (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  sender_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  recipient_id uuid references auth.users(id) on delete cascade,
  body text not null default '' check (char_length(body) <= 20000),
  status text not null default 'draft' check (status in ('draft', 'sent')),
  from_city text,
  to_city text,
  distance_km integer,
  sent_at timestamptz,
  deliver_at timestamptz,   -- null while "sent" but waiting for the partner to join
  read_at timestamptz,
  notified_at timestamptz,  -- arrival email sent
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index letters_couple_idx on public.letters(couple_id);
create index letters_sender_idx on public.letters(sender_id);
create index letters_recipient_deliver_idx on public.letters(recipient_id, deliver_at);

-- ── helpers ───────────────────────────────────────────────────
create or replace function public.my_couple_id()
returns uuid language sql stable security definer set search_path = '' as $$
  select couple_id from public.profiles where id = auth.uid()
$$;

-- Great-circle ("straight line") distance in km
create or replace function public.distance_km(lat1 double precision, lng1 double precision, lat2 double precision, lng2 double precision)
returns double precision language sql immutable set search_path = '' as $$
  select 2 * 6371 * asin(sqrt(
    power(sin(radians(lat2 - lat1) / 2), 2) +
    cos(radians(lat1)) * cos(radians(lat2)) * power(sin(radians(lng2 - lng1) / 2), 2)
  ))
$$;

-- Delivery time in whole hours.
-- 25.65 km/h = pooled straight-line average of Canada Post Tracked Packet –
-- International standards from Toronto (41 destinations, business days × 7/5).
-- Then ±24 h of randomness, with a 24 h floor so nearby partners still wait a day.
create or replace function public.delivery_hours(km double precision)
returns integer language sql volatile set search_path = '' as $$
  select greatest(24, round(km / 25.65)::int + (floor(random() * 49)::int - 24))
$$;

create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;

create trigger profiles_touch before update on public.profiles for each row execute function public.touch_updated_at();
create trigger letters_touch before update on public.letters for each row execute function public.touch_updated_at();

-- New auth user → profile row
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id) values (new.id) on conflict do nothing;
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ── Row level security ────────────────────────────────────────
alter table public.couples enable row level security;
alter table public.profiles enable row level security;
alter table public.letters enable row level security;

create policy "couple members read couple" on public.couples
  for select to authenticated using (id = (select public.my_couple_id()));

create policy "read self and partner" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or (couple_id is not null and couple_id = (select public.my_couple_id())));

create policy "update self" on public.profiles
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- Sender sees all their own letters. Recipient only sees a letter once it has arrived.
create policy "read own or arrived" on public.letters
  for select to authenticated
  using (
    sender_id = (select auth.uid())
    or (recipient_id = (select auth.uid()) and status = 'sent' and deliver_at <= now())
  );

create policy "create drafts" on public.letters
  for insert to authenticated
  with check (sender_id = (select auth.uid()) and status = 'draft' and couple_id = (select public.my_couple_id()));

create policy "edit own drafts" on public.letters
  for update to authenticated
  using (sender_id = (select auth.uid()) and status = 'draft')
  with check (sender_id = (select auth.uid()) and status = 'draft');

create policy "delete own drafts" on public.letters
  for delete to authenticated
  using (sender_id = (select auth.uid()) and status = 'draft');

-- Column-level limits: the browser may only write these columns directly.
revoke insert, update on public.profiles from anon, authenticated;
grant update (display_name, notify_email) on public.profiles to authenticated;

revoke insert, update on public.letters from anon, authenticated;
grant insert (couple_id, body) on public.letters to authenticated;
grant update (body) on public.letters to authenticated;

revoke all on public.couples from anon;
revoke all on public.profiles from anon;
revoke all on public.letters from anon;
revoke insert, update, delete on public.couples from authenticated;

-- ── RPCs: the only way to pair, send, move, delete ────────────
create or replace function public.create_invite()
returns text language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  existing uuid;
  code text;
  alphabet text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
begin
  if uid is null then raise exception 'not signed in'; end if;
  select couple_id into existing from public.profiles where id = uid;
  if existing is not null then
    select invite_code into code from public.couples where id = existing;
    return code;
  end if;
  loop
    code := '';
    for i in 1..6 loop
      code := code || substr(alphabet, 1 + floor(random() * length(alphabet))::int, 1);
    end loop;
    exit when not exists (select 1 from public.couples where invite_code = code);
  end loop;
  insert into public.couples (invite_code, created_by) values (code, uid) returning id into existing;
  update public.profiles set couple_id = existing where id = uid;
  return code;
end $$;

-- Schedules letters that were "sent" before the partner joined (or before a location was set).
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

create or replace function public.join_couple(p_code text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  target public.couples;
  mine uuid;
  members int;
begin
  if uid is null then raise exception 'not signed in'; end if;
  select * into target from public.couples where invite_code = upper(trim(p_code));
  if target.id is null then raise exception 'invalid code'; end if;

  select couple_id into mine from public.profiles where id = uid;
  if mine = target.id then return target.id; end if;

  select count(*) into members from public.profiles where couple_id = target.id;
  if members >= 2 then raise exception 'this invite has already been used'; end if;

  if mine is not null then
    if (select count(*) from public.profiles where couple_id = mine) > 1 then
      raise exception 'you are already paired';
    end if;
    -- leave my own unused invite behind, bringing any drafts along
    update public.profiles set couple_id = target.id where id = uid;
    update public.letters set couple_id = target.id where couple_id = mine;
    delete from public.couples where id = mine;
  else
    update public.profiles set couple_id = target.id where id = uid;
  end if;

  update public.couples set paired_at = now() where id = target.id;
  perform public.schedule_queued_letters(target.id);
  return target.id;
end $$;

create or replace function public.send_letter(p_letter uuid)
returns public.letters language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  l public.letters;
begin
  select * into l from public.letters where id = p_letter and sender_id = uid and status = 'draft';
  if l.id is null then raise exception 'letter not found'; end if;
  if char_length(trim(l.body)) = 0 then raise exception 'letter is empty'; end if;
  update public.letters set status = 'sent', sent_at = now() where id = l.id;
  perform public.schedule_queued_letters(l.couple_id);
  select * into l from public.letters where id = p_letter;
  return l;
end $$;

-- Either partner can change either location (shared setting).
-- Letters already in the mail keep their original delivery time.
create or replace function public.update_location(
  p_target uuid, p_city text, p_region text, p_country text, p_lat double precision, p_lng double precision)
returns void language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); mine uuid;
begin
  if uid is null then raise exception 'not signed in'; end if;
  mine := public.my_couple_id();
  if p_target <> uid and (mine is null or not exists (
      select 1 from public.profiles where id = p_target and couple_id = mine)) then
    raise exception 'not allowed';
  end if;
  update public.profiles set city = p_city, region = p_region, country = p_country, lat = p_lat, lng = p_lng
  where id = p_target;
  if mine is not null then perform public.schedule_queued_letters(mine); end if;
end $$;

create or replace function public.mark_read(p_letter uuid)
returns void language sql security definer set search_path = '' as $$
  update public.letters set read_at = coalesce(read_at, now())
  where id = p_letter and recipient_id = auth.uid() and status = 'sent' and deliver_at <= now()
$$;

create or replace function public.delete_account()
returns void language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); mine uuid;
begin
  if uid is null then raise exception 'not signed in'; end if;
  select couple_id into mine from public.profiles where id = uid;
  delete from auth.users where id = uid;
  if mine is not null and not exists (select 1 from public.profiles where couple_id = mine) then
    delete from public.couples where id = mine;
  end if;
end $$;

-- Only signed-in users can call functions
revoke execute on all functions in schema public from public, anon;
grant execute on function
  public.my_couple_id(), public.create_invite(), public.join_couple(text), public.send_letter(uuid),
  public.update_location(uuid, text, text, text, double precision, double precision),
  public.mark_read(uuid), public.delete_account(),
  public.distance_km(double precision, double precision, double precision, double precision)
to authenticated;
