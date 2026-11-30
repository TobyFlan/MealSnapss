# MealSnapss

Someone else picks the better-looking meal photo, and the loser pays the bill.

## 1. Supabase (once)

1. Create a project at [supabase.com](https://supabase.com) (the free tier is enough).
2. Go to **SQL Editor → New query** and run each file in [`supabase/`](supabase/) in order: paste it, click **Run**, then do the next one.
   - [`001_initial.sql`](supabase/001_initial.sql): accounts, matches and photo storage.
   - [`002_friends_challenges.sql`](supabase/002_friends_challenges.sql): friend codes, challenges, deleting matches and profile pictures.
   - [`003_google_places.sql`](supabase/003_google_places.sql): links each match to its restaurant on Google Maps.
   - [`004_undo_verdict.sql`](supabase/004_undo_verdict.sql): records who undid a verdict.

   If you already ran the first file, only run the ones after it.
3. **Authentication → Sign In / Providers → Email**: turn off **Confirm email** so new accounts can sign in straight away.
   Supabase's built-in email sender only delivers to members of your Supabase team and only a few emails an hour, so confirmation emails to your friend won't arrive. If you want confirmation on, first add your own email provider under **Authentication → Emails → SMTP Settings**. Then add your app's address (for example `http://localhost:5173` and your Netlify URL) under **Authentication → URL Configuration → Redirect URLs**, so the link in the email opens the app.
4. **Project Settings → API**: copy the project URL and the **publishable** key (or the legacy `anon` key). Never use the secret key in the app.

The free tier pauses a project after a week with no activity. If the app stops loading, open the Supabase dashboard and click **Restore**.

## 2. Restaurant search (Google Places)

New challenge searches Google for the restaurant, so each match links to the exact place on Google Maps. The search runs in a Supabase Edge Function ([`supabase/functions/places`](supabase/functions/places/index.ts)), which keeps the Google key out of the app.

1. In the [Google Cloud console](https://console.cloud.google.com), create a project and turn on billing for it. Google asks for a card even though light use like this falls inside its free monthly allowance.
2. **APIs & Services → Library**: enable **Places API (New)**.
3. **APIs & Services → Credentials → Create credentials → API key**. Edit the key and, under **API restrictions**, restrict it to **Places API (New)**.
4. Cap the usage so a bug can never run up a bill: **APIs & Services → Places API (New) → Quotas**, and set **Autocomplete requests per day** to something like 300. Also add a budget alert under **Billing → Budgets & alerts**.
5. In the Supabase dashboard, **Edge Functions → Secrets**: add `GOOGLE_PLACES_KEY` with the key from step 3.
6. **Edge Functions → Deploy a new function → Via editor**: name it `places`, paste in [`supabase/functions/places/index.ts`](supabase/functions/places/index.ts) and deploy. Leave **Verify JWT** on, so only signed-in players can use it.

   With the Supabase CLI instead (no admin rights needed): `npx supabase login`, `npx supabase link --project-ref <your project ref>`, then `npx supabase functions deploy places`.

Until this is set up, New challenge still works: the search shows an error and you can use the restaurant name as typed.

## 3. Run it locally

```sh
cp .env.example .env.local   # then paste in the URL and anon key
npm install
npm run dev
```

## 4. Deploy (free)

Any static host works. With Netlify:

1. Push this repo to GitHub, then **Add new site → Import an existing project**.
2. Build command `npm run build`, publish directory `dist`.
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` under **Site configuration → Environment variables**, then redeploy.

## 5. Install on phones

**iPhone:** open the site in Safari, tap **Share → Add to Home Screen**.

**Android APK:**

1. Go to [pwabuilder.com](https://www.pwabuilder.com), enter the deployed URL and choose **Package for stores → Android**.
2. Download the package. It contains an `.apk` for sideloading and an `assetlinks.json`.
3. Put `assetlinks.json` at `public/.well-known/assetlinks.json` and redeploy. Without it, the app shows a browser address bar at the top.
4. Copy the `.apk` to the phone and open it (allow "install unknown apps" when asked).

Keep the signing key from the PWABuilder download. You need it to build updates that install over the old version.
