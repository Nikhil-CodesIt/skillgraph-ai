-- SkillGraph AI — Supabase PostgreSQL Schema & Row Level Security (RLS)
-- Run this script in your Supabase Dashboard -> SQL Editor for project: apoccxgkpdhckmpnkleo

create table if not exists public.student_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  headline text not null default '',
  target_career_id text not null default 'fullstack-web-dev',
  education_summary text not null default '',
  graduation_year integer not null default 2027,
  weekly_hours_available integer not null default 12,
  preferred_language text not null default 'en' check (preferred_language in ('en', 'hi')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id)
);

create table if not exists public.skill_assessments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  skill_id text not null,
  current_level integer not null check (current_level between 0 and 4),
  updated_at timestamptz not null default now(),
  unique (user_id, skill_id)
);

create table if not exists public.learning_roadmap_steps (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  step_id text not null,
  skill_id text not null,
  status text not null default 'not_started' check (status in ('not_started', 'in_progress', 'completed')),
  updated_at timestamptz not null default now(),
  unique (user_id, step_id)
);

-- Enable Row Level Security on all user tables
alter table public.student_profiles enable row level security;
alter table public.skill_assessments enable row level security;
alter table public.learning_roadmap_steps enable row level security;

-- Strict ownership policies: users can only read/write their own rows
create policy "Users can view own profile"
  on public.student_profiles for select
  using (auth.uid() = user_id);

create policy "Users can insert own profile"
  on public.student_profiles for insert
  with check (auth.uid() = user_id);

create policy "Users can update own profile"
  on public.student_profiles for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete own profile"
  on public.student_profiles for delete
  using (auth.uid() = user_id);

create policy "Users can manage own skill assessments"
  on public.skill_assessments for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can manage own roadmap steps"
  on public.learning_roadmap_steps for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
