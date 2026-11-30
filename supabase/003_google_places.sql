-- Run after 002_friends_challenges.sql: SQL Editor → New query → paste → Run.
-- Links a match to the exact restaurant on Google Maps.

-- Google's place ID for the restaurant. Google's terms allow storing it indefinitely;
-- the pin on the in-app map still uses the phone's own location (lat, lng).
alter table public.rounds add column place_id text;
