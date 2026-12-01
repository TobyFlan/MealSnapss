# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

- Frontend: React (the owner's most comfortable stack).
- Delivery: Android as an installable APK; iPhone as a home-screen web app (PWA), because paying for an Apple developer account is ruled out. One web codebase serves both. The APK is made with PWABuilder from the deployed site.
- Backend: Supabase (auth, Postgres, storage) called directly from the app, plus one Edge Function that calls Google Places so the Google key stays off the phone.
- Maps: Google Maps in the app (browser key restricted to the site), plus a link that opens Google Maps. Usage is capped by daily quotas so it stays inside Google's free allowance.

## Users

The owner and their friends, playing in pairs. Two of them eat out together and play a game: each photographs their own restaurant meal, someone else (a waiter, a friend, anyone nearby) picks which photo looks better, and the loser pays for both meals. They use the app at the restaurant table, on their phones, right after the verdict.

## Product Purpose

A shared record of the game. Each round stores the restaurant, both players' meal photos, and who won and who lost. It replaces memory and camera-roll searching with a single history both players trust.

Success: logging a round at the table is fast enough not to interrupt the meal, and either player can look back at past rounds and the overall record.

## Positioning

A scorekeeper for one game: two friends' meal photos, judged by someone else. Food diaries, nutrition tracking and social feeds are out of scope.

## Operating Context

- Used mid-meal in a restaurant, on a phone, often one-handed, in mixed lighting.
- The judge never uses the app. A player records the verdict.
- Each player has an account and a friend code. Friends add each other by code, and any two friends can play.

## Capabilities and Constraints

Confirmed:
- Accounts with a name and profile picture, and friends added by code or invite link.
- A match starts as a challenge: the challenger picks a friend and picks the restaurant from a Google Places search (or types its name if it isn't found), and the friend accepts before photos can be added.
- Each match stores the restaurant's Google place ID, so "Google Maps" opens that exact restaurant. The in-app map is Google Maps, so pins sit on the restaurant itself (looked up each time the map opens, since Google's terms don't allow storing it); matches without a place ID use the phone's location.
- Judging uses a full-screen photo viewer with no names on screen. The judge swipes between the photos and swipes up on the winner.
- Either player can undo a verdict after confirming. Undoing clears any bill on that match and shows both players who did it, so the record can't silently change.
- Either player can delete a match, live or finished. It disappears for both, along with its photos and bill.
- Stats show wins, losses and money over time, filterable by friend.
- Per round: the restaurant, two meal photos (one per player), winner and loser.
- An in-app map of where matches were played, plus a Google Maps link on each match.
- Bill amount, entered once per match (the loser is prompted, but either player can enter or correct it), in the local currency of wherever the meal was. The running total of who has paid what is shown in New Taiwan dollars (TWD), whatever currencies the meals were in.
- Ties: if the judge won't pick, the round is void. It stays in the history, but it counts as neither a win nor a loss and its bill is left out of the running total.
- No paid Apple developer account.

Open decisions:
- Removing a friend.
- Resetting a forgotten password from inside the app.

## Brand Commitments

The owner chose a clean Google (Material 3) style, light only, with no decorative shapes, on 2026-11-30. It replaced an earlier Bauhaus look the owner rejected.

## Evidence on Hand

None yet. The project is empty. Don't invent sample rounds, stats or users beyond the two real players.

## Product Principles

1. Logging a round at the table must be quick enough not to interrupt the meal.
2. Both players must be able to trust the record.
3. The app is for small groups of friends who eat out together, with no public profiles, feeds or growth mechanics.
4. It must cost nothing to run or to install on either phone.
