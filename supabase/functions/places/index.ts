// Restaurant search for the New challenge screen, using Google Places Autocomplete (New).
// It runs on Supabase so the Google API key never ships inside the app. Supabase only lets
// signed-in players call it.

const KEY = Deno.env.get('GOOGLE_PLACES_KEY')
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (!KEY) return json({ error: 'GOOGLE_PLACES_KEY is not set' }, 500)

  const { input, lat, lng, session } = await req.json().catch(() => ({}))
  if (typeof input !== 'string' || input.trim().length < 2 || input.length > 100) return json({ suggestions: [] })

  const body: Record<string, unknown> = {
    input,
    sessionToken: typeof session === 'string' ? session : undefined,
    includedPrimaryTypes: ['restaurant', 'cafe', 'bar', 'bakery', 'meal_takeaway'],
  }
  if (typeof lat === 'number' && typeof lng === 'number') {
    const here = { latitude: lat, longitude: lng }
    // Bias towards places near the player, and ask for each result's distance from them.
    body.locationBias = { circle: { center: here, radius: 1000 } }
    body.origin = here
  }

  const res = await fetch('https://places.googleapis.com/v1/places:autocomplete', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': KEY },
    body: JSON.stringify(body),
  })
  const data = await res.json()
  if (!res.ok) return json({ error: data.error?.message ?? 'Google Places request failed' }, 502)

  return json({
    suggestions: (data.suggestions ?? [])
      .filter((s: { placePrediction?: unknown }) => s.placePrediction)
      .map(({ placePrediction: p }: { placePrediction: any }) => ({
        id: p.placeId,
        name: p.structuredFormat?.mainText?.text ?? p.text?.text,
        detail: p.structuredFormat?.secondaryText?.text ?? '',
        distance: p.distanceMeters ?? null,
      })),
  })
})
