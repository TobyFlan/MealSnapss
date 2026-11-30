-- Run once in the Supabase dashboard: SQL Editor → New query → paste → Run.

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null
);

alter table public.profiles enable row level security;
create policy "Signed-in users can see players" on public.profiles
  for select to authenticated using (true);
create policy "Players can rename themselves" on public.profiles
  for update to authenticated using (id = auth.uid());

-- Create a profile for every new account, using the name given at sign-up.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1)));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create table public.rounds (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  created_by uuid not null default auth.uid() references public.profiles,
  restaurant text not null,
  lat double precision,
  lng double precision,
  player_a uuid not null references public.profiles,
  player_b uuid not null references public.profiles,
  photo_a text,
  photo_b text,
  result text not null default 'pending' check (result in ('pending', 'a_won', 'b_won', 'void')),
  bill_amount numeric check (bill_amount > 0),
  bill_currency text,
  bill_twd numeric,
  check (player_a <> player_b)
);

alter table public.rounds enable row level security;
create policy "Players see their rounds" on public.rounds
  for select to authenticated using (auth.uid() in (player_a, player_b));
create policy "Players start rounds they are in" on public.rounds
  for insert to authenticated with check (auth.uid() in (player_a, player_b));
-- shortcut: either player can change any field (including the result), fine between two friends; restrict per column if more people join.
create policy "Players update their rounds" on public.rounds
  for update to authenticated using (auth.uid() in (player_a, player_b));

-- Private photo storage; the app reads it through short-lived signed links.
insert into storage.buckets (id, name, public) values ('photos', 'photos', false);
create policy "Signed-in users can upload photos" on storage.objects
  for insert to authenticated with check (bucket_id = 'photos');
-- shortcut: any signed-in user can view any photo; scope by round if more than two people use the app.
create policy "Signed-in users can view photos" on storage.objects
  for select to authenticated using (bucket_id = 'photos');
