-- =====================================================================
-- MOONLIGHT PROTOCOL — hourly scheduler for the email function
-- Run AFTER you have deployed the Edge Function (see README, Part 6).
--
-- 1. Replace YOUR-PROJECT-REF with your project reference (the xxxx in xxxx.supabase.co)
-- 2. Replace YOUR-CRON-SECRET with the same random string you set as the CRON_SECRET function secret
-- =====================================================================

create extension if not exists pg_cron;
create extension if not exists pg_net;

-- remove an older schedule if you are re-running this file
select cron.unschedule('moonlight-hourly')
where exists (select 1 from cron.job where jobname = 'moonlight-hourly');

select cron.schedule(
  'moonlight-hourly',
  '0 * * * *',                                   -- top of every hour
  $$
  select net.http_post(
    url     := 'https://YOUR-PROJECT-REF.supabase.co/functions/v1/send-notifications',
    headers := jsonb_build_object(
                 'Content-Type',  'application/json',
                 'x-cron-secret', 'YOUR-CRON-SECRET'
               ),
    body    := '{}'::jsonb
  );
  $$
);

-- Check it is registered:
--   select jobid, jobname, schedule, active from cron.job;
-- Check recent runs:
--   select * from cron.job_run_details order by start_time desc limit 10;
-- Stop it:
--   select cron.unschedule('moonlight-hourly');
