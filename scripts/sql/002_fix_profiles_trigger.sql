-- Recreate profiles trigger with SECURITY DEFINER and set search_path. Insert username from metadata.
-- Safe to re-run: replaces function and trigger
create or replace function public.ensure_profile()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, username)
  values (new.id, coalesce(new.raw_user_meta_data->>'username', null))
  on conflict (id) do update
  set username = coalesce(excluded.username, public.profiles.username),
      updated_at = now();
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.ensure_profile();
