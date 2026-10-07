-- Every 5 minutes, ask the app to send any due notification emails.
-- The shared secret is stored in Supabase Vault as 'cron_secret' (set once in the SQL editor:
--   select vault.create_secret('<same value as CRON_SECRET in Vercel>', 'cron_secret');
-- ) — it is deliberately not in this file.
create extension if not exists pg_cron;
create extension if not exists pg_net;

select cron.unschedule(jobid) from cron.job where jobname = 'slow-mail-notify';

select cron.schedule(
  'slow-mail-notify',
  '*/5 * * * *',
  $$
  select net.http_get(
    url := 'https://slow-mail-rho.vercel.app/api/cron/notify',
    headers := jsonb_build_object(
      'Authorization',
      'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'cron_secret')
    ),
    timeout_milliseconds := 30000
  );
  $$
);
