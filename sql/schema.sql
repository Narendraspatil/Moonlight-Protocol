-- =====================================================================
-- MOONLIGHT PROTOCOL — Supabase schema
-- Run this whole file once in: Supabase Dashboard → SQL Editor → New query
-- Safe to re-run (uses IF NOT EXISTS / DROP POLICY IF EXISTS).
-- =====================================================================

-- ---------- helpers ----------------------------------------------------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ---------- 1. users (mirror of auth.users) ----------------------------
create table if not exists public.users (
  id         uuid primary key references auth.users(id) on delete cascade,
  email      text,
  created_at timestamptz not null default now()
);

-- ---------- 2. profiles -------------------------------------------------
create table if not exists public.profiles (
  user_id          uuid primary key references public.users(id) on delete cascade,
  display_name     text,
  partner_nickname text not null default 'Her',
  anniversary      date,
  onboarded        boolean not null default false,
  xp               integer not null default 0,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
drop trigger if exists trg_profiles_updated on public.profiles;
create trigger trg_profiles_updated before update on public.profiles
  for each row execute function public.set_updated_at();

-- ---------- 15. settings ------------------------------------------------
create table if not exists public.settings (
  user_id              uuid primary key references public.users(id) on delete cascade,
  theme                text not null default 'space'
                       check (theme in ('space','agent','rpg','military','fantasy')),
  discreet_mode        boolean not null default true,
  in_app_notifications boolean not null default true,
  email_enabled        boolean not null default false,
  email_address        text,
  brief_hour           smallint not null default 8 check (brief_hour between 0 and 23),
  weekly_day           smallint not null default 0 check (weekly_day between 0 and 6), -- 0 = Sunday
  monthly_review       boolean not null default true,
  timezone             text not null default 'UTC',
  updated_at           timestamptz not null default now()
);
drop trigger if exists trg_settings_updated on public.settings;
create trigger trg_settings_updated before update on public.settings
  for each row execute function public.set_updated_at();

-- ---------- 3. cycle_data ----------------------------------------------
-- One row per logged cycle start. The newest row drives all predictions.
create table if not exists public.cycle_data (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references public.users(id) on delete cascade,
  start_date    date not null,
  cycle_length  smallint not null default 28 check (cycle_length between 18 and 60),
  period_length smallint not null default 5  check (period_length between 1 and 14),
  notes         text,
  created_at    timestamptz not null default now(),
  unique (user_id, start_date)
);
create index if not exists idx_cycle_user_date on public.cycle_data (user_id, start_date desc);

-- ---------- 4. partner_preferences -------------------------------------
create table if not exists public.partner_preferences (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.users(id) on delete cascade,
  category   text not null check (category in
             ('chocolate','snack','drink','flower','movie','music','restaurant','comfort','support')),
  item       text not null,
  created_at timestamptz not null default now(),
  unique (user_id, category, item)
);

-- ---------- 5. journal_entries -----------------------------------------
-- entry_type 'daily'    = normal journal entry
-- entry_type 'recovery' = result of a Mood Recovery Kit (feeds learning)
create table if not exists public.journal_entries (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references public.users(id) on delete cascade,
  entry_date      date not null default current_date,
  entry_type      text not null default 'daily' check (entry_type in ('daily','recovery')),
  mood            smallint check (mood between 1 and 5),
  energy          smallint check (energy between 1 and 5),
  day_quality     smallint check (day_quality between 1 and 5),
  activities      text[] not null default '{}',
  helped          text[] not null default '{}',
  missteps        text[] not null default '{}',
  argument        boolean not null default false,
  argument_topic  text,
  argument_time   text check (argument_time in ('morning','afternoon','evening','night')),
  positive_moment text,
  notes           text,
  recovery_kit    text,
  phase           text,
  cycle_day       smallint,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index if not exists idx_journal_user_date on public.journal_entries (user_id, entry_date desc);
drop trigger if exists trg_journal_updated on public.journal_entries;
create trigger trg_journal_updated before update on public.journal_entries
  for each row execute function public.set_updated_at();

-- ---------- 6. playbook_insights ---------------------------------------
create table if not exists public.playbook_insights (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references public.users(id) on delete cascade,
  kind           text not null check (kind in ('works','avoid')),
  label          text not null,
  score          smallint not null default 50 check (score between 0 and 100),
  evidence_count integer not null default 0,
  source         text not null default 'auto' check (source in ('auto','seed','manual')),
  phase          text,
  notes          text,
  pinned         boolean not null default false,
  updated_at     timestamptz not null default now(),
  unique (user_id, kind, label)
);
drop trigger if exists trg_insights_updated on public.playbook_insights;
create trigger trg_insights_updated before update on public.playbook_insights
  for each row execute function public.set_updated_at();

-- ---------- 7. missions (your own custom missions) ---------------------
-- The built-in mission catalogue ships inside js/content.js.
create table if not exists public.missions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.users(id) on delete cascade,
  title       text not null,
  description text,
  category    text not null default 'custom',
  xp          smallint not null default 10 check (xp between 1 and 100),
  phase       text,           -- null = any phase
  active      boolean not null default true,
  created_at  timestamptz not null default now()
);

-- ---------- 8. mission_history -----------------------------------------
create table if not exists public.mission_history (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references public.users(id) on delete cascade,
  mission_key  text not null,               -- catalogue key, custom:<uuid>, or lesson:<id>
  mission_id   uuid references public.missions(id) on delete set null,
  title        text,
  category     text,
  xp           smallint not null default 10,
  mission_date date not null default current_date,
  completed_at timestamptz not null default now(),
  note         text,
  unique (user_id, mission_key, mission_date)
);
create index if not exists idx_mh_user_date on public.mission_history (user_id, mission_date desc);

-- ---------- 9. gift_inventory ------------------------------------------
create table if not exists public.gift_inventory (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references public.users(id) on delete cascade,
  category       text not null check (category in
                 ('chocolate','flowers','snack','drink','comfort','gift_idea')),
  name           text not null,
  last_purchased date,
  times_given    integer not null default 0,
  success_score  numeric(3,2),              -- running average, 1.00 – 5.00
  rating_count   integer not null default 0,
  restock_days   smallint,                  -- remind when older than this
  notes          text,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
drop trigger if exists trg_gift_updated on public.gift_inventory;
create trigger trg_gift_updated before update on public.gift_inventory
  for each row execute function public.set_updated_at();

-- ---------- 10. memory_vault -------------------------------------------
create table if not exists public.memory_vault (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.users(id) on delete cascade,
  category   text not null check (category in
             ('favorite','gift_idea','destination','future_plan','memory','story','bucket_list')),
  title      text not null,
  body       text,
  tags       text[] not null default '{}',
  remind_on  date,
  image_path text,                          -- path inside the 'memories' storage bucket
  done       boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
drop trigger if exists trg_memory_updated on public.memory_vault;
create trigger trg_memory_updated before update on public.memory_vault
  for each row execute function public.set_updated_at();

-- ---------- 11. important_dates ----------------------------------------
create table if not exists public.important_dates (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.users(id) on delete cascade,
  title       text not null,
  event_date  date not null,
  kind        text not null default 'event' check (kind in
              ('anniversary','birthday','first_date','event','trip','planned_date')),
  recurring   boolean not null default false,
  remind_days integer[] not null default '{60,30,14,7,1}',
  notes       text,
  created_at  timestamptz not null default now()
);

-- ---------- 12. notifications ------------------------------------------
create table if not exists public.notifications (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references public.users(id) on delete cascade,
  kind          text not null,
  theme         text,
  title         text not null,
  body          text not null,
  channel       text not null default 'in_app' check (channel in ('in_app','email')),
  dedupe_key    text,
  scheduled_for timestamptz not null default now(),
  sent_at       timestamptz,
  read_at       timestamptz,
  meta          jsonb not null default '{}'::jsonb,
  created_at    timestamptz not null default now(),
  unique (user_id, channel, dedupe_key)
);
create index if not exists idx_notif_user_created on public.notifications (user_id, created_at desc);

-- ---------- 13. email_templates ----------------------------------------
-- user_id NULL + is_system = built-in coded templates (seed_templates.sql).
create table if not exists public.email_templates (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid references public.users(id) on delete cascade,
  theme      text not null,
  kind       text not null,   -- notification | daily_brief | weekly_brief | mission_alert | support_opportunity | monthly_review
  phase      text,
  subject    text,
  body       text not null,
  is_system  boolean not null default false,
  created_at timestamptz not null default now()
);
create unique index if not exists uq_email_templates_system
  on public.email_templates (theme, kind, coalesce(phase,''), body) where user_id is null;
create index if not exists idx_email_templates_lookup on public.email_templates (theme, kind, phase);

-- ---------- 14. analytics ----------------------------------------------
create table if not exists public.analytics (
  id                  uuid primary key default gen_random_uuid(),
  user_id             uuid not null references public.users(id) on delete cascade,
  metric_date         date not null default current_date,
  support_score       numeric(5,1),
  health_score        numeric(5,1),
  journal_consistency numeric(5,1),
  mission_completion  numeric(5,1),
  communication_score numeric(5,1),
  gift_effectiveness  numeric(5,1),
  snapshot            jsonb not null default '{}'::jsonb,
  created_at          timestamptz not null default now(),
  unique (user_id, metric_date)
);

-- =====================================================================
-- NEW USER BOOTSTRAP + SINGLE-USER LOCK
-- =====================================================================
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.users (id, email) values (new.id, new.email) on conflict do nothing;
  insert into public.profiles (user_id) values (new.id) on conflict do nothing;
  insert into public.settings (user_id, email_address) values (new.id, new.email) on conflict do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Only ONE account may ever exist. To allow another account later run:
--   drop trigger if exists enforce_single_user on auth.users;
create or replace function public.enforce_single_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from auth.users) >= 1 then
    raise exception 'Moonlight Protocol is a single-user system. Sign-ups are closed.';
  end if;
  return new;
end $$;

drop trigger if exists enforce_single_user on auth.users;
create trigger enforce_single_user before insert on auth.users
  for each row execute function public.enforce_single_user();

-- =====================================================================
-- ROW LEVEL SECURITY
-- =====================================================================
alter table public.users               enable row level security;
alter table public.profiles            enable row level security;
alter table public.settings            enable row level security;
alter table public.cycle_data          enable row level security;
alter table public.partner_preferences enable row level security;
alter table public.journal_entries     enable row level security;
alter table public.playbook_insights   enable row level security;
alter table public.missions            enable row level security;
alter table public.mission_history     enable row level security;
alter table public.gift_inventory      enable row level security;
alter table public.memory_vault        enable row level security;
alter table public.important_dates     enable row level security;
alter table public.notifications       enable row level security;
alter table public.email_templates     enable row level security;
alter table public.analytics           enable row level security;

-- users: a person can read / update only their own row
drop policy if exists users_select_own on public.users;
create policy users_select_own on public.users for select to authenticated using (id = auth.uid());
drop policy if exists users_update_own on public.users;
create policy users_update_own on public.users for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- profiles + settings: keyed by user_id
do $$
declare t text;
begin
  foreach t in array array['profiles','settings'] loop
    execute format('drop policy if exists %I on public.%I', t||'_select_own', t);
    execute format('create policy %I on public.%I for select to authenticated using (user_id = auth.uid())', t||'_select_own', t);
    execute format('drop policy if exists %I on public.%I', t||'_insert_own', t);
    execute format('create policy %I on public.%I for insert to authenticated with check (user_id = auth.uid())', t||'_insert_own', t);
    execute format('drop policy if exists %I on public.%I', t||'_update_own', t);
    execute format('create policy %I on public.%I for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid())', t||'_update_own', t);
    execute format('drop policy if exists %I on public.%I', t||'_delete_own', t);
    execute format('create policy %I on public.%I for delete to authenticated using (user_id = auth.uid())', t||'_delete_own', t);
  end loop;
end $$;

-- all other per-user tables: full CRUD on own rows only
do $$
declare t text;
begin
  foreach t in array array[
    'cycle_data','partner_preferences','journal_entries','playbook_insights','missions',
    'mission_history','gift_inventory','memory_vault','important_dates','notifications','analytics'
  ] loop
    execute format('drop policy if exists %I on public.%I', t||'_select_own', t);
    execute format('create policy %I on public.%I for select to authenticated using (user_id = auth.uid())', t||'_select_own', t);
    execute format('drop policy if exists %I on public.%I', t||'_insert_own', t);
    execute format('create policy %I on public.%I for insert to authenticated with check (user_id = auth.uid())', t||'_insert_own', t);
    execute format('drop policy if exists %I on public.%I', t||'_update_own', t);
    execute format('create policy %I on public.%I for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid())', t||'_update_own', t);
    execute format('drop policy if exists %I on public.%I', t||'_delete_own', t);
    execute format('create policy %I on public.%I for delete to authenticated using (user_id = auth.uid())', t||'_delete_own', t);
  end loop;
end $$;

-- email_templates: everyone signed-in can READ system templates + own ones;
-- only your own custom templates can be written. System rows are written by seed SQL / service role.
drop policy if exists email_templates_select on public.email_templates;
create policy email_templates_select on public.email_templates for select to authenticated
  using (user_id is null or user_id = auth.uid());
drop policy if exists email_templates_insert_own on public.email_templates;
create policy email_templates_insert_own on public.email_templates for insert to authenticated
  with check (user_id = auth.uid() and is_system = false);
drop policy if exists email_templates_update_own on public.email_templates;
create policy email_templates_update_own on public.email_templates for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid() and is_system = false);
drop policy if exists email_templates_delete_own on public.email_templates;
create policy email_templates_delete_own on public.email_templates for delete to authenticated
  using (user_id = auth.uid());

-- Nothing is readable without logging in.
revoke all on all tables in schema public from anon;

-- =====================================================================
-- STORAGE (private bucket for Memory Vault photos)
-- Files live at   memories/<user-id>/<file>   and only that user can touch them.
-- =====================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('memories', 'memories', false, 5242880,
        array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do update set public = false, file_size_limit = 5242880;

drop policy if exists memories_obj_select on storage.objects;
create policy memories_obj_select on storage.objects for select to authenticated
  using (bucket_id = 'memories' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists memories_obj_insert on storage.objects;
create policy memories_obj_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'memories' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists memories_obj_update on storage.objects;
create policy memories_obj_update on storage.objects for update to authenticated
  using (bucket_id = 'memories' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists memories_obj_delete on storage.objects;
create policy memories_obj_delete on storage.objects for delete to authenticated
  using (bucket_id = 'memories' and (storage.foldername(name))[1] = auth.uid()::text);
