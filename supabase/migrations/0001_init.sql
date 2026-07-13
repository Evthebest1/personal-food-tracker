-- Personal Food Tracker — initial schema
-- Single-tenant app: no user_id columns, no RLS policies (access control is the
-- app-level password gate; all reads/writes go through the Supabase service role key).

create extension if not exists pgcrypto;

create table if not exists food_entries (
  id uuid primary key default gen_random_uuid(),
  entry_date date not null,
  entry_time timestamptz not null default now(),
  source text not null check (source in ('photo', 'voice', 'text', 'manual')),
  description text not null,
  portion_size text check (portion_size in ('small', 'medium', 'large')),
  photo_storage_path text,
  calories numeric not null,
  protein_g numeric not null,
  carbs_g numeric not null,
  fat_g numeric not null,
  ai_raw_response jsonb,
  was_edited boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists food_entries_entry_date_idx on food_entries (entry_date);

create table if not exists exercise_entries (
  id uuid primary key default gen_random_uuid(),
  entry_date date not null,
  entry_time timestamptz not null default now(),
  description text not null,
  duration_minutes integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists exercise_entries_entry_date_idx on exercise_entries (entry_date);

create table if not exists daily_targets (
  id smallint primary key check (id = 1),
  calories numeric not null,
  protein_g numeric not null,
  carbs_g numeric not null,
  fat_g numeric not null,
  updated_at timestamptz not null default now()
);

insert into daily_targets (id, calories, protein_g, carbs_g, fat_g)
values (1, 2200, 150, 220, 70)
on conflict (id) do nothing;

create table if not exists trading_cards (
  id uuid primary key default gen_random_uuid(),
  entry_date date not null unique,
  image_storage_path text not null,
  totals_snapshot jsonb not null,
  generated_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Enable RLS with no policies: locks these tables out of the public
-- Supabase API (anon/authenticated keys). Server code uses the service role
-- key, which bypasses RLS, so app functionality is unaffected.
alter table food_entries enable row level security;
alter table exercise_entries enable row level security;
alter table daily_targets enable row level security;
alter table trading_cards enable row level security;

-- Storage buckets: meal-photos (private, signed URLs) and trading-cards (public read).
insert into storage.buckets (id, name, public)
values ('meal-photos', 'meal-photos', false)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('trading-cards', 'trading-cards', true)
on conflict (id) do nothing;
