-- Safe-guard: only create if not exists
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  avatar_url text,
  bio text,
  points integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Basic RLS
alter table public.profiles enable row level security;

-- Policies: users can read all profiles
create policy "Profiles are viewable by everyone"
on public.profiles for select
using (true);

-- Users can insert/update only their own row
create policy "Users can insert their own profile"
on public.profiles for insert
with check (auth.uid() = id);

create policy "Users can update their own profile"
on public.profiles for update
using (auth.uid() = id);

-- Upsert convenience function (optional)
create or replace function public.ensure_profile()
returns trigger
language plpgsql
as $$
begin
  insert into public.profiles (id)
  values (new.id)
  on conflict (id) do nothing;
  return new;
end;
$$;

-- Auto-create profile row on signup
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.ensure_profile();
