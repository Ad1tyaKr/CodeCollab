-- Achievements catalog
create table if not exists public.achievements (
  id text primary key,
  title text not null,
  description text not null,
  category text not null, -- solving | streak | collaboration | special
  rarity text not null check (rarity in ('common','uncommon','rare','epic','legendary')),
  points int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Per-user stats
create table if not exists public.user_stats (
  user_id uuid primary key references auth.users(id) on delete cascade,
  points int not null default 0,
  problems_solved int not null default 0,
  current_streak int not null default 0,
  longest_streak int not null default 0,
  last_solved_at timestamptz,
  updated_at timestamptz not null default now()
);

-- Unlocked achievements
create table if not exists public.user_achievements (
  user_id uuid not null references auth.users(id) on delete cascade,
  achievement_id text not null references public.achievements(id) on delete cascade,
  unlocked_at timestamptz not null default now(),
  primary key (user_id, achievement_id)
);

-- RLS
alter table public.achievements enable row level security;
alter table public.user_stats enable row level security;
alter table public.user_achievements enable row level security;

-- Anyone can read catalog
do $$
begin
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'achievements' and policyname = 'achievements_select_all'
  ) then
    create policy achievements_select_all on public.achievements
      for select using (true);
  end if;
end$$;

-- Only owner can read/update own stats
do $$
begin
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'user_stats' and policyname = 'user_stats_select_own'
  ) then
    create policy user_stats_select_own on public.user_stats
      for select using (auth.uid() = user_id);
  end if;

  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'user_stats' and policyname = 'user_stats_upsert_own'
  ) then
    create policy user_stats_upsert_own on public.user_stats
      for insert with check (auth.uid() = user_id)
      to authenticated;

    create policy user_stats_update_own on public.user_stats
      for update using (auth.uid() = user_id) with check (auth.uid() = user_id)
      to authenticated;
  end if;
end$$;

-- Only owner can read/insert their unlocked achievements
do $$
begin
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'user_achievements' and policyname = 'user_achievements_select_own'
  ) then
    create policy user_achievements_select_own on public.user_achievements
      for select using (auth.uid() = user_id);
  end if;

  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'user_achievements' and policyname = 'user_achievements_insert_own'
  ) then
    create policy user_achievements_insert_own on public.user_achievements
      for insert with check (auth.uid() = user_id)
      to authenticated;
  end if;
end$$;

-- Helpful indexes
create index if not exists user_achievements_user_id_idx on public.user_achievements(user_id);
create index if not exists user_achievements_achievement_id_idx on public.user_achievements(achievement_id);
create index if not exists user_stats_points_desc_idx on public.user_stats(points desc);

-- Seed a few achievements (idempotent)
insert into public.achievements (id, title, description, category, rarity, points)
values
  ('first-solve','First Solve','Solve your first problem','solving','common',50),
  ('problem-solver','Problem Solver','Solve 10 problems','solving','uncommon',150),
  ('streak-starter','Streak Starter','Solve problems 3 days in a row','streak','rare',200),
  ('team-player','Team Player','Collaborate in a live session','collaboration','uncommon',100),
  ('marathoner','Marathoner','Maintain a 7-day streak','streak','epic',300)
on conflict (id) do nothing;
