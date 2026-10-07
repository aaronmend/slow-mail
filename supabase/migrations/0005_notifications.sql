-- Notification emails: "a letter has arrived" and "your partner joined".
-- Emails are sent by the app's /api/cron/notify route (via Resend). These functions let that
-- route atomically claim what needs sending, so nothing is ever emailed twice.

alter table public.couples add column if not exists joined_notified_at timestamptz;

-- Don't email about things that happened before notifications existed.
update public.letters set notified_at = now()
 where status = 'sent' and deliver_at <= now() and notified_at is null;
update public.couples set joined_notified_at = now()
 where paired_at is not null and joined_notified_at is null;

create or replace function public.claim_arrival_notifications(p_limit integer default 50)
returns table (
  letter_id uuid, recipient_id uuid, sender_id uuid,
  from_city text, to_city text, distance_km integer, sent_at timestamptz, deliver_at timestamptz
)
language sql security definer set search_path = '' as $$
  update public.letters l set notified_at = now()
   where l.id in (
     select id from public.letters
      where status = 'sent' and recipient_id is not null
        and deliver_at <= now() and notified_at is null
      order by deliver_at
      limit p_limit
      for update skip locked)
  returning l.id, l.recipient_id, l.sender_id, l.from_city, l.to_city, l.distance_km, l.sent_at, l.deliver_at
$$;

create or replace function public.claim_join_notifications(p_limit integer default 50)
returns table (couple_id uuid, inviter_id uuid, joiner_id uuid)
language sql security definer set search_path = '' as $$
  with claimed as (
    update public.couples c set joined_notified_at = now()
     where c.id in (
       select id from public.couples
        where paired_at is not null and joined_notified_at is null and created_by is not null
        limit p_limit
        for update skip locked)
    returning c.id, c.created_by
  )
  select cl.id, cl.created_by,
         (select p.id from public.profiles p where p.couple_id = cl.id and p.id <> cl.created_by limit 1)
    from claimed cl
$$;

-- Only the server (service role) may call these.
revoke execute on function public.claim_arrival_notifications(integer) from public, anon, authenticated;
revoke execute on function public.claim_join_notifications(integer) from public, anon, authenticated;
grant execute on function public.claim_arrival_notifications(integer) to service_role;
grant execute on function public.claim_join_notifications(integer) to service_role;
