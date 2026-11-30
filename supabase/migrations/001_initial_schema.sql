-- ============================================================
-- DCTS HLS Dashboard — Supabase Schema
-- Run this in the Supabase SQL Editor (Dashboard → SQL)
-- ============================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ============================================================
-- EVENTS table (core patient safety events)
-- ============================================================
create table if not exists public.events (
  id            uuid primary key default uuid_generate_v4(),
  sort          integer,
  date          text,              -- "26-Apr-26" display format
  month_key     text,              -- "2026-04" for grouping
  month_label   text,              -- "Apr 2026" for display
  year          integer,
  month_num     integer,
  patient       text not null,
  event         text not null,
  level         text not null,     -- "Level 0" – "Level 6"
  level_num     integer generated always as (
                  case level
                    when 'Level 0' then 0 when 'Level 1' then 1
                    when 'Level 2' then 2 when 'Level 3' then 3
                    when 'Level 4' then 4 when 'Level 5' then 5
                    when 'Level 6' then 6 else null
                  end
                ) stored,
  cf1           text,              -- Contributing Factor 1
  cf2           text,              -- Contributing Factor 2
  potential_harm text,
  recovery      text,
  action        text,
  responsible   text,
  status        text not null default 'Open',
  notes         text,              -- admin notes field
  created_at    timestamptz default now(),
  updated_at    timestamptz default now()
);

-- Index for common filters
create index idx_events_level    on public.events(level);
create index idx_events_month    on public.events(month_key);
create index idx_events_status   on public.events(status);
create index idx_events_level_num on public.events(level_num);

-- ============================================================
-- ACTIONS table (improvement actions tracker)
-- ============================================================
create table if not exists public.actions (
  id           uuid primary key default uuid_generate_v4(),
  event_id     uuid references public.events(id) on delete set null,
  title        text not null,
  description  text,
  responsible  text,
  due_date     date,
  priority     text default 'Medium', -- 'Low' | 'Medium' | 'High' | 'Critical'
  status       text default 'Open',   -- 'Open' | 'In Progress' | 'Closed'
  created_at   timestamptz default now(),
  updated_at   timestamptz default now()
);

-- ============================================================
-- PROFILES table (extends Supabase auth.users)
-- ============================================================
create table if not exists public.profiles (
  id        uuid primary key references auth.users(id) on delete cascade,
  email     text unique not null,
  full_name text,
  role      text not null default 'viewer', -- 'viewer' | 'editor' | 'admin'
  created_at timestamptz default now()
);

-- ============================================================
-- Row Level Security (RLS)
-- ============================================================

alter table public.events   enable row level security;
alter table public.actions  enable row level security;
alter table public.profiles enable row level security;

-- Everyone can read events (authenticated)
create policy "events_select" on public.events
  for select using (auth.role() = 'authenticated');

-- Only editors/admins can insert/update/delete events
create policy "events_insert" on public.events
  for insert with check (
    exists (select 1 from public.profiles
            where id = auth.uid() and role in ('editor','admin'))
  );

create policy "events_update" on public.events
  for update using (
    exists (select 1 from public.profiles
            where id = auth.uid() and role in ('editor','admin'))
  );

create policy "events_delete" on public.events
  for delete using (
    exists (select 1 from public.profiles
            where id = auth.uid() and role = 'admin')
  );

-- Actions: same pattern
create policy "actions_select" on public.actions
  for select using (auth.role() = 'authenticated');

create policy "actions_insert" on public.actions
  for insert with check (
    exists (select 1 from public.profiles
            where id = auth.uid() and role in ('editor','admin'))
  );

create policy "actions_update" on public.actions
  for update using (
    exists (select 1 from public.profiles
            where id = auth.uid() and role in ('editor','admin'))
  );

-- Profiles: users can read all, update own only; admin can update all
create policy "profiles_select" on public.profiles
  for select using (auth.role() = 'authenticated');

create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);

-- ============================================================
-- Auto-update updated_at timestamps
-- ============================================================
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger events_updated_at
  before update on public.events
  for each row execute function public.set_updated_at();

create trigger actions_updated_at
  before update on public.actions
  for each row execute function public.set_updated_at();

-- ============================================================
-- Auto-create profile on signup
-- ============================================================
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    'viewer'  -- default role; promote to admin/editor manually
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================
-- Useful views
-- ============================================================

-- Monthly summary view
create or replace view public.monthly_summary as
select
  month_key,
  month_label,
  year,
  month_num,
  count(*) as total,
  count(*) filter (where level_num >= 4) as high_severity,
  count(*) filter (where level_num <= 1) as low_severity,
  round(avg(level_num), 2) as avg_level
from public.events
group by month_key, month_label, year, month_num
order by month_key;

-- Contributing factors summary
create or replace view public.cf_summary as
with cfs as (
  select cf1 as cf from public.events where cf1 is not null and cf1 <> ''
  union all
  select cf2 from public.events where cf2 is not null and cf2 <> ''
)
select cf, count(*) as cnt
from cfs
group by cf
order by cnt desc;

-- Level summary
create or replace view public.level_summary as
select
  level,
  level_num,
  count(*) as cnt,
  round(count(*) * 100.0 / sum(count(*)) over (), 1) as pct
from public.events
group by level, level_num
order by level_num desc;
