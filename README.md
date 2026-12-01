# MealSnapss

Someone else picks the better-looking meal photo, and the loser pays the bill.

## 1. Supabase (once)

1. Create a project at [supabase.com](https://supabase.com) (the free tier is enough).
2. Go to **SQL Editor → New query** and run each file in [`supabase/`](supabase/) in order: paste it, click **Run**, then do the next one.
   - [`001_initial.sql`](supabase/001_initial.sql): accounts, matches and photo storage.
   - [`002_friends_challenges.sql`](supabase/002_friends_challenges.sql): friend codes, challenges, deleting matches and profile pictures.
   - [`003_google_places.sql`](supabase/003_google_places.sql): links each match to its restaurant on Google Maps.
   - [`004_undo_verdict.sql`](supabase/004_undo_verdict.sql): records who undid a verdict.
   - [`005_player_color.sql`](supabase/005_player_color.sql): each player's chosen colour.

   If you already ran the first file, only run the ones after it.
3. **Authentication → Sign In / Providers → Email**: turn off **Confirm email** so new accounts can sign in straight away.
   Supabase's built-in email sender only delivers to members of your Supabase team and only a few emails an hour, so confirmation emails to your friend won't arrive. If you want confirmation on, first add your own email provider under **Authentication → Emails → SMTP Settings**. Then add your app's address (for example `http://localhost:5173` and your Netlify URL) under **Authentication → URL Configuration → Redirect URLs**, so the link in the email opens the app.
4. **Project Settings → API**: copy the project URL and the **publishable** key (or the legacy `anon` key). Never use the secret key in the app.

The free tier pauses a project after a week with no activity. If the app stops loading, open the Supabase dashboard and click **Restore**.

## 2. Google (restaurant search and the map)

The app uses two Google keys:

- **Server key** (restaurant search): stays inside a Supabase Edge Function ([`supabase/functions/places`](supabase/functions/places/index.ts)), so it never ships in the app.
- **Browser key** (the Map tab): has to load in the app, so it is locked to your site's address instead.

### Restaurant search (server key)

1. In the [Google Cloud console](https://console.cloud.google.com), create a project and turn on billing. Google asks for a card even though this usage stays inside its free monthly allowance (see "Keeping it free" below).
2. **APIs & Services → Library**: enable **Places API (New)**.
3. **APIs & Services → Credentials → Create credentials → API key**. Edit it: **Application restrictions: None**, **API restrictions: Places API (New)**.
4. In Supabase, **Edge Functions → Secrets**: add `GOOGLE_PLACES_KEY` with that key.
5. **Edge Functions → Deploy a new function → Via editor**: name it `places`, paste in [`supabase/functions/places/index.ts`](supabase/functions/places/index.ts) and deploy. Leave **Verify JWT** on.

### Map (browser key)

1. **APIs & Services → Library**: enable **Maps JavaScript API**.
2. **Credentials → Create credentials → API key** (a second key). Edit it:
   - **Application restrictions: Websites**, and add `http://localhost:5173/*` plus your Netlify address, e.g. `https://your-site.netlify.app/*`.
   - **API restrictions: Maps JavaScript API** and **Places API (New)**. The map looks up each restaurant's location.
3. Optional but recommended: **Google Maps Platform → Map management → Create Map ID** (type JavaScript, Vector). Without one the app uses Google's demo ID.
4. Put the key in `.env.local` as `VITE_GOOGLE_MAPS_KEY` (and the Map ID as `VITE_GOOGLE_MAP_ID`), and add the same two to Netlify's environment variables.

### Keeping it free

Google bills per request, with a free allowance each month for each kind of request. A budget only emails you; it doesn't stop spending. **Quotas** are the hard limit: once one is reached, Google refuses further requests that day instead of charging. Check the current free allowances on Google's pricing page, then:

1. **APIs & Services → Enabled APIs → Places API (New) → Quotas & system limits.** Find the per-day limits for autocomplete requests and for place details requests, click the pencil next to each, and set them to **300 per day**.
2. **APIs & Services → Enabled APIs → Maps JavaScript API → Quotas & system limits.** Set **map loads per day** to **300**.
3. At 300 a day, a month tops out around 9,300 of each, below a 10,000 free monthly allowance. If the pricing page shows a lower allowance for any of them, set that quota to the allowance divided by 31.
4. **Billing → Budgets & alerts → Create budget**: amount **$1**, with email alerts at 50%, 90% and 100%. You'll hear about anything unexpected long before it matters.

If a quota is ever hit, search or the map stops working until the next day; the rest of the app keeps going, and "Use the name as typed" still lets you start a match.

## 3. Run it locally

```sh
cp .env.example .env.local   # then fill in the Supabase and Google values
npm install
npm run dev
```

## 4. Deploy (free)

Any static host works. With Netlify:

1. Push this repo to GitHub, then **Add new site → Import an existing project**.
2. Build command `npm run build`, publish directory `dist`.
3. Add `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_GOOGLE_MAPS_KEY` and `VITE_GOOGLE_MAP_ID` under **Site configuration → Environment variables**, then redeploy.

## 5. Install on phones

**iPhone:** open the site in Safari, tap **Share → Add to Home Screen**.

**Android APK:**

1. Go to [pwabuilder.com](https://www.pwabuilder.com), enter the deployed URL and choose **Package for stores → Android**.
2. Download the package. It contains an `.apk` for sideloading and an `assetlinks.json`.
3. Put `assetlinks.json` at `public/.well-known/assetlinks.json` and redeploy. Without it, the app shows a browser address bar at the top.
4. Copy the `.apk` to the phone and open it (allow "install unknown apps" when asked).

Keep the signing key from the PWABuilder download. You need it to build updates that install over the old version.
