-- Run after 003_google_places.sql: SQL Editor → New query → paste → Run.
-- Records who last undid a verdict, so both players can see it on the match.

alter table public.rounds add column undone_by uuid references public.profiles;
