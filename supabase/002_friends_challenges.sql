-- Run once after 001_initial.sql: SQL Editor → New query → paste → Run.
-- Adds friend codes, friendships, challenges that must be accepted, deleting matches, and profile pictures.

-- Friend codes: 6 characters, without look-alikes such as 0/O and 1/I.
create function public.new_friend_code() returns text
language sql volatile as $$
  select string_agg(substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 1 + floor(random() * 32)::int, 1), '')
  from generate_series(1, 6);
$$;

alter table public.profiles
  add column friend_code text unique default public.new_friend_code(),
  add column avatar_path text;
update public.profiles set friend_code = public.new_friend_code() where friend_code is null;
alter table public.profiles alter column friend_code set not null;

-- One row per direction, so "my friends" is a plain filter on user_id.
create table public.friendships (
  user_id uuid not null references public.profiles on delete cascade,
  friend_id uuid not null references public.profiles on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, friend_id),
  check (user_id <> friend_id)
);

alter table public.friendships enable row level security;
create policy "Players see their friendships" on public.friendships
  for select to authenticated using (user_id = auth.uid());
create policy "Players remove friends" on public.friendships
  for delete to authenticated using (auth.uid() in (user_id, friend_id));

-- People who already played each other become friends.
insert into public.friendships (user_id, friend_id)
select distinct a, b from (
  select player_a a, player_b b from public.rounds
  union select player_b, player_a from public.rounds
) pairs
on conflict do nothing;

create function public.is_friend(other uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.friendships where user_id = auth.uid() and friend_id = other);
$$;

-- Adding a friend by code goes through this function, so codes can't be listed.
create function public.add_friend(code text) returns public.profiles
language plpgsql security definer set search_path = '' as $$
declare
  friend public.profiles;
begin
  select * into friend from public.profiles where friend_code = upper(trim(code));
  if friend is null then
    raise exception 'No one has the friend code %', upper(trim(code));
  end if;
  if friend.id = auth.uid() then
    raise exception 'That is your own friend code';
  end if;
  insert into public.friendships (user_id, friend_id)
  values (auth.uid(), friend.id), (friend.id, auth.uid())
  on conflict do nothing;
  return friend;
end;
$$;

-- Profiles: you see yourself, your friends, and anyone you have played.
drop policy "Signed-in users can see players" on public.profiles;
create policy "Players see themselves, friends and opponents" on public.profiles
  for select to authenticated using (
    id = auth.uid()
    or public.is_friend(id)
    or exists (
      select 1 from public.rounds r
      where (r.player_a = auth.uid() and r.player_b = profiles.id)
         or (r.player_b = auth.uid() and r.player_a = profiles.id)
    )
  );

-- Rounds now start as a challenge ('invited') that the opponent accepts ('pending').
alter table public.rounds drop constraint rounds_result_check;
alter table public.rounds add constraint rounds_result_check
  check (result in ('invited', 'pending', 'a_won', 'b_won', 'void'));

-- The challenger is always player_a and can only challenge a friend.
drop policy "Players start rounds they are in" on public.rounds;
create policy "Players challenge their friends" on public.rounds
  for insert to authenticated with check (
    player_a = auth.uid() and public.is_friend(player_b) and result = 'invited'
  );

-- Either player can delete a match; it disappears for both.
create policy "Players delete their rounds" on public.rounds
  for delete to authenticated using (auth.uid() in (player_a, player_b));

-- Meal photos live under <round id>/ and are now limited to that round's players.
create function public.plays_in(round_folder text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.rounds
    where id::text = round_folder and auth.uid() in (player_a, player_b)
  );
$$;

drop policy "Signed-in users can upload photos" on storage.objects;
drop policy "Signed-in users can view photos" on storage.objects;
create policy "Players upload photos to their rounds" on storage.objects
  for insert to authenticated with check (bucket_id = 'photos' and public.plays_in((storage.foldername(name))[1]));
create policy "Players view photos from their rounds" on storage.objects
  for select to authenticated using (bucket_id = 'photos' and public.plays_in((storage.foldername(name))[1]));
create policy "Players delete photos from their rounds" on storage.objects
  for delete to authenticated using (bucket_id = 'photos' and public.plays_in((storage.foldername(name))[1]));

-- Profile pictures: public, one folder per user, only you can change yours.
insert into storage.buckets (id, name, public) values ('avatars', 'avatars', true);
create policy "Players upload their own avatar" on storage.objects
  for insert to authenticated with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "Players delete their own avatar" on storage.objects
  for delete to authenticated using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
