-- Internal helpers should never be callable from the browser.
-- (Supabase grants EXECUTE to `authenticated` by default, so revoke explicitly.)
revoke execute on function public.schedule_queued_letters(uuid) from authenticated, anon, public;
revoke execute on function public.handle_new_user() from authenticated, anon, public;
revoke execute on function public.delivery_hours(double precision) from authenticated, anon, public;
revoke execute on function public.touch_updated_at() from authenticated, anon, public;

-- Daily ping from Vercel Cron so the free project never pauses for inactivity.
create or replace function public.heartbeat()
returns timestamptz language sql stable set search_path = '' as $$ select now() $$;
revoke execute on function public.heartbeat() from public;
grant execute on function public.heartbeat() to anon, authenticated;
