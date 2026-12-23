-- =====================================================================
-- Moonlight Protocol — Supabase schema (run once in SQL Editor)
-- Tables, Row Level Security, policies, storage bucket, auth triggers.
-- Safe to re-run: uses IF NOT EXISTS / DROP POLICY IF EXISTS.
-- =====================================================================

create or replace function public.set_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

-- 1. users (mirror of auth.users, one row) ----------------------------
create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  created_at timestamptz not null default now()
);

-- 2. profiles ---------------------------------------------------------
create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade default auth.uid(),
  display_name text,
  partner_nickname text,
  anniversary date,
  first_date date,
  partner_birthday date,
  avg_cycle_length int not null default 28 check (avg_cycle_length between 18 and 60),
  avg_period_length int not null default 5 check (avg_period_length between 1 and 12),
  timezone text not null default 'UTC',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. cycle_data -------------------------------------------------------
create table if not exists public.cycle_data (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  start_date date not null,
  end_date date,
  cycle_length int,
  period_length int,
  notes text,
  created_at timestamptz not null default now(),
  unique (user_id, start_date)
);

-- 4. partner_preferences ---------------------------------------------
create table if not exists public.partner_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade default auth.uid(),
  favorites jsonb not null default '{}'::jsonb,   -- {chocolate:[], snacks:[], drinks:[], flowers:[], movies:[], music:[], restaurants:[], comfort:[]}
  support_prefs text[] not null default '{}',
  dislikes text,
  updated_at timestamptz not null default now()
);

-- 5. journal_entries --------------------------------------------------
create table if not exists public.journal_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  entry_date date not null default current_date,
  mood text,
  outcome smallint check (outcome between 1 and 5),
  activities text[] not null default '{}',
  support_actions text[] not null default '{}',
  had_argument boolean not null default false,
  argument_topic text,
  positive_moment boolean not null default false,
  positive_text text,
  note text,
  cycle_phase text,
  cycle_day int,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, entry_date)
);

-- 6. playbook_insights ------------------------------------------------
create table if not exists public.playbook_insights (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kind text not null check (kind in ('works','avoid','mixed')),
  label text not null,
  score int not null default 50 check (score between 0 and 100),
  evidence_count int not null default 0,
  source text not null default 'seed' check (source in ('seed','learned','manual')),
  note text,
  updated_at timestamptz not null default now(),
  unique (user_id, label)
);

-- 7. missions ---------------------------------------------------------
create table if not exists public.missions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  mission_date date not null default current_date,
  title text not null,
  description text,
  category text,
  phase text,
  points int not null default 10,
  status text not null default 'pending' check (status in ('pending','done','skipped')),
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, mission_date, title)
);

-- 8. mission_history --------------------------------------------------
create table if not exists public.mission_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  mission_id uuid references public.missions(id) on delete set null,
  title text not null,
  points int not null default 0,
  completed_on date not null default current_date,
  created_at timestamptz not null default now()
);

-- 9. gift_inventory ---------------------------------------------------
create table if not exists public.gift_inventory (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  category text not null default 'snack' check (category in ('chocolate','flower','snack','comfort','gift_idea')),
  notes text,
  in_stock text not null default 'unknown' check (in_stock in ('unknown','have','low','out')),
  last_purchased date,
  reminder_days int not null default 21,
  rating_sum int not null default 0,
  rating_count int not null default 0,
  success_score int generated always as (
    case when rating_count = 0 then null else round(rating_sum::numeric / rating_count / 5 * 100)::int end
  ) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 10. memory_vault ----------------------------------------------------
create table if not exists public.memory_vault (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kind text not null default 'memory' check (kind in ('favorite','gift_idea','destination','plan','memory','story','bucket_list')),
  title text not null,
  body text,
  tags text[] not null default '{}',
  remind_on date,
  done boolean not null default false,
  photo_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 11. important_dates -------------------------------------------------
create table if not exists public.important_dates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null,
  kind text not null default 'event' check (kind in ('anniversary','birthday','first_date','event','trip','other')),
  event_date date not null,
  recurring boolean not null default true,
  remind_days int[] not null default '{30,14,7,1}',
  notes text,
  created_at timestamptz not null default now()
);

-- 12. notifications ---------------------------------------------------
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  theme text,
  category text,
  title text,
  body text not null,
  channel text not null default 'in_app' check (channel in ('in_app','email')),
  dedupe_key text,
  read_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, dedupe_key)
);

-- 13. email_templates -------------------------------------------------
create table if not exists public.email_templates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kind text not null check (kind in ('daily_brief','weekly_brief','mission_alert','support_opportunity','monthly_review')),
  theme text not null,
  subject text not null,
  body text not null,
  updated_at timestamptz not null default now(),
  unique (user_id, kind, theme)
);

-- 14. analytics (daily snapshots + learning events) -------------------
create table if not exists public.analytics (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kind text not null default 'snapshot' check (kind in ('snapshot','event')),
  metric text not null,
  metric_date date not null default current_date,
  value numeric,
  meta jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists analytics_lookup on public.analytics (user_id, metric, metric_date);

-- 15. settings --------------------------------------------------------
create table if not exists public.settings (
  user_id uuid primary key references auth.users(id) on delete cascade default auth.uid(),
  theme text not null default 'space' check (theme in ('space','agent','rpg','military','fantasy')),
  stealth_mode boolean not null default true,
  notifications_enabled boolean not null default true,
  browser_alerts boolean not null default false,
  email_enabled boolean not null default false,
  email_address text,
  brief_hour int not null default 8 check (brief_hour between 0 and 23),
  weekly_day int not null default 0 check (weekly_day between 0 and 6),   -- 0 = Sunday
  email_kinds jsonb not null default '{"daily_brief":true,"weekly_brief":true,"mission_alert":true,"support_opportunity":true,"monthly_review":true}',
  onboarded boolean not null default false,
  updated_at timestamptz not null default now()
);

-- indexes
create index if not exists journal_user_date on public.journal_entries (user_id, entry_date desc);
create index if not exists missions_user_date on public.missions (user_id, mission_date);
create index if not exists dates_user on public.important_dates (user_id, event_date);
create index if not exists notif_user_created on public.notifications (user_id, created_at desc);

-- updated_at triggers
do $$ declare t text; begin
  foreach t in array array['profiles','partner_preferences','journal_entries','playbook_insights','gift_inventory','memory_vault','email_templates','settings'] loop
    execute format('drop trigger if exists trg_%1$s_updated on public.%1$I', t);
    execute format('create trigger trg_%1$s_updated before update on public.%1$I for each row execute function public.set_updated_at()', t);
  end loop;
end $$;

-- =====================================================================
-- Row Level Security: every row is private to its owner.
-- =====================================================================
alter table public.users enable row level security;
drop policy if exists users_select_own on public.users;
drop policy if exists users_update_own on public.users;
create policy users_select_own on public.users for select to authenticated using (id = auth.uid());
create policy users_update_own on public.users for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

do $$ declare t text; begin
  foreach t in array array['profiles','cycle_data','partner_preferences','journal_entries','playbook_insights','missions','mission_history',
                           'gift_inventory','memory_vault','important_dates','notifications','email_templates','analytics','settings'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "%1$s_select_own" on public.%1$I', t);
    execute format('drop policy if exists "%1$s_insert_own" on public.%1$I', t);
    execute format('drop policy if exists "%1$s_update_own" on public.%1$I', t);
    execute format('drop policy if exists "%1$s_delete_own" on public.%1$I', t);
    execute format('create policy "%1$s_select_own" on public.%1$I for select to authenticated using (user_id = auth.uid())', t);
    execute format('create policy "%1$s_insert_own" on public.%1$I for insert to authenticated with check (user_id = auth.uid())', t);
    execute format('create policy "%1$s_update_own" on public.%1$I for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid())', t);
    execute format('create policy "%1$s_delete_own" on public.%1$I for delete to authenticated using (user_id = auth.uid())', t);
  end loop;
end $$;

-- anonymous visitors get nothing
revoke all on all tables in schema public from anon;

-- =====================================================================
-- Auth integration: create rows for the first user, refuse a second one.
-- (To allow a different user later, delete the old row from auth.users.)
-- =====================================================================
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from public.users) then
    raise exception 'Moonlight Protocol is a single-user system';
  end if;
  insert into public.users (id, email) values (new.id, new.email);
  insert into public.profiles (user_id) values (new.id);
  insert into public.settings (user_id, email_address) values (new.id, new.email);
  insert into public.partner_preferences (user_id) values (new.id);
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- =====================================================================
-- Storage: private bucket for memory photos, one folder per user.
-- =====================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('memory-photos', 'memory-photos', false, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = false, file_size_limit = 5242880, allowed_mime_types = array['image/jpeg','image/png','image/webp'];

drop policy if exists "memphoto_select" on storage.objects;
drop policy if exists "memphoto_insert" on storage.objects;
drop policy if exists "memphoto_update" on storage.objects;
drop policy if exists "memphoto_delete" on storage.objects;
create policy "memphoto_select" on storage.objects for select to authenticated using (bucket_id = 'memory-photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "memphoto_insert" on storage.objects for insert to authenticated with check (bucket_id = 'memory-photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "memphoto_update" on storage.objects for update to authenticated using (bucket_id = 'memory-photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "memphoto_delete" on storage.objects for delete to authenticated using (bucket_id = 'memory-photos' and (storage.foldername(name))[1] = auth.uid()::text);

-- =====================================================================
-- Email automation (OPTIONAL — run AFTER deploying the send-briefs function)
-- Enable extensions pg_cron and pg_net first (Dashboard → Database → Extensions).
-- Replace <PROJECT_REF> and <CRON_SECRET> (same value as the function secret).
-- =====================================================================
-- select cron.schedule('moonlight-hourly-briefs', '0 * * * *', $$
--   select net.http_post(
--     url := 'https://<PROJECT_REF>.supabase.co/functions/v1/send-briefs',
--     headers := jsonb_build_object('Content-Type','application/json','x-cron-secret','<CRON_SECRET>'),
--     body := '{}'::jsonb);
-- $$);
-- To stop:  select cron.unschedule('moonlight-hourly-briefs');
