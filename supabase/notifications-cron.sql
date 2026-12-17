-- Bildirim göndericisini her 5 dakikada bir çalıştırır.
-- Çalıştırmadan önce iki yeri değiştir:
--   FONKSIYON_ADRESI → Edge Functions sayfasındaki send-notifications adresi
--   CRON_SIFRESI     → Secrets'a yazdığın CRON_SECRET değerinin aynısı

create extension if not exists pg_cron;
create extension if not exists pg_net;

select cron.unschedule('lumi-notifications')
where exists (select 1 from cron.job where jobname = 'lumi-notifications');

select cron.schedule(
  'lumi-notifications',
  '*/5 * * * *',
  $$
  select net.http_post(
    url := 'FONKSIYON_ADRESI',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-cron-secret', 'CRON_SIFRESI'
    ),
    body := '{"action":"cron"}'::jsonb
  );
  $$
);
