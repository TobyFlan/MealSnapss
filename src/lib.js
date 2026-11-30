import { supabase } from './supabase'
import { toTwd } from './score'

export * from './score'

export const go = (path) => (location.hash = path)

// Turns a failure into words a player can act on, and logs the technical detail for debugging.
export function friendly(e, what) {
  console.error(e)
  if (e?.friendly) return e.message
  return `Couldn't ${what}. Check your connection and try again.`
}

export const userError = (message) => Object.assign(new Error(message), { friendly: true })

export const recordText = (t) =>
  `${t.wins} won · ${t.losses} lost${t.ties ? ` · ${t.ties} ${t.ties === 1 ? 'tie' : 'ties'}` : ''}`

// Signed photo links are cached so polling doesn't make every photo re-download.
const signed = new Map() // path → { url, expires }

async function signPhotos(paths) {
  const now = Date.now()
  const stale = paths.filter((p) => !(signed.get(p)?.expires > now + 5 * 60_000))
  if (stale.length) {
    const { data, error } = await supabase.storage.from('photos').createSignedUrls(stale, 3600)
    if (error) throw error
    for (const s of data) if (s.signedUrl) signed.set(s.path, { url: s.signedUrl, expires: now + 3600_000 })
  }
}

const avatarUrl = (path) => path && supabase.storage.from('avatars').getPublicUrl(path).data.publicUrl

// Everything the app shows, in three small queries; refetched on a timer while the app is open.
export async function loadAll(me) {
  const [profiles, friendships, rounds] = await Promise.all([
    supabase.from('profiles').select(),
    supabase.from('friendships').select('friend_id, created_at').eq('user_id', me),
    supabase.from('rounds').select().order('created_at', { ascending: false }),
  ])
  for (const r of [profiles, friendships, rounds]) if (r.error) throw r.error

  await backfillTwd(rounds.data)
  await signPhotos(rounds.data.flatMap((r) => [r.photo_a, r.photo_b]).filter(Boolean))
  for (const r of rounds.data) {
    r.url_a = signed.get(r.photo_a)?.url
    r.url_b = signed.get(r.photo_b)?.url
  }

  const people = Object.fromEntries(profiles.data.map((p) => [p.id, { ...p, avatar: avatarUrl(p.avatar_path) }]))
  return { people, friends: friendships.data.map((f) => f.friend_id), rounds: rounds.data }
}

export async function deleteRound(id) {
  // Remove every photo in the match's folder, including replaced ones, then the match itself.
  const { data: files } = await supabase.storage.from('photos').list(id)
  if (files?.length) await supabase.storage.from('photos').remove(files.map((f) => `${id}/${f.name}`))
  const { error } = await supabase.from('rounds').delete().eq('id', id)
  if (error) throw error
}

export async function twdRates() {
  const res = await fetch('https://open.er-api.com/v6/latest/TWD')
  const json = await res.json()
  if (json.result !== 'success') throw new Error('Exchange rates are unavailable right now')
  return json.rates
}

// Bills saved while the rate service was down are converted on the next load.
async function backfillTwd(rounds) {
  const todo = rounds.filter((r) => r.bill_amount != null && r.bill_twd == null)
  if (!todo.length) return
  const rates = await twdRates().catch(() => null)
  if (!rates) return
  for (const r of todo) {
    r.bill_twd = toTwd(r.bill_amount, r.bill_currency, rates)
    if (r.bill_twd != null) await supabase.from('rounds').update({ bill_twd: r.bill_twd }).eq('id', r.id)
  }
}

export const money = (amount, currency = 'TWD') =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    ...(currency === 'TWD' && { minimumFractionDigits: 0, maximumFractionDigits: 0 }),
  }).format(amount)

// Fixed English formats, so a Chinese-language phone doesn't mix "11月21日" into English text.
export const day = (iso) => new Date(iso).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })
export const month = (iso) => new Date(iso).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

// With a Google place ID the link opens that exact restaurant; otherwise it searches.
export function mapsUrl(r) {
  const base = 'https://www.google.com/maps/search/?api=1'
  if (r.place_id) return `${base}&query=${encodeURIComponent(r.restaurant)}&query_place_id=${encodeURIComponent(r.place_id)}`
  return `${base}&query=${encodeURIComponent(r.lat != null ? `${r.lat},${r.lng}` : r.restaurant)}`
}

// Google Places suggestions through the `places` Supabase function (supabase/functions/places).
// `session` groups one search's keystrokes for Google's billing.
export async function searchPlaces(input, coords, session) {
  const { data, error } = await supabase.functions.invoke('places', {
    body: { input, lat: coords?.latitude, lng: coords?.longitude, session },
  })
  if (error || data?.error) throw new Error(data?.error ?? error.message)
  return data.suggestions
}

// Phone photos are several MB; 1280px JPEGs are ~200 KB and still look sharp.
// `square` center-crops, for profile pictures.
export async function shrink(file, max = 1280, square = false) {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const side = Math.min(bitmap.width, bitmap.height)
  const [sw, sh] = square ? [side, side] : [bitmap.width, bitmap.height]
  const scale = Math.min(1, max / Math.max(sw, sh))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(sw * scale)
  canvas.height = Math.round(sh * scale)
  canvas
    .getContext('2d')
    .drawImage(bitmap, (bitmap.width - sw) / 2, (bitmap.height - sh) / 2, sw, sh, 0, 0, canvas.width, canvas.height)
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Couldn't read that photo"))), 'image/jpeg', 0.8),
  )
}
