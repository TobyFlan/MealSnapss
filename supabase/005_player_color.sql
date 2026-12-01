-- Run after 004_undo_verdict.sql: SQL Editor → New query → paste → Run.
-- Each player's chosen colour (picked on Friends). Empty means the app picks one from their id.

alter table public.profiles add column color text
  check (color in ('purple', 'teal', 'amber', 'magenta', 'olive', 'slate'));
