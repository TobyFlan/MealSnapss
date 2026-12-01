import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { supabase } from './supabase'
import { useData } from './data'
import { searchPlaces } from './lib'
import Avatar from './Avatar'
import Icon from './Icon'

// Short notes about location, worded for what the player can do about it.
function locationProblem(e) {
  if (!window.isSecureContext || !navigator.geolocation)
    return { text: "Location isn't available here, so nearby places won't come first.", retry: false }
  if (e.code === e.PERMISSION_DENIED) {
    const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone
    return {
      text: installed
        ? "Location is off for MealSnapss. Turn it on in your phone's settings to see nearby places first."
        : 'Location is off for this site. Turn it on in your browser settings to see nearby places first.',
      retry: false,
    }
  }
  return { text: "Couldn't find your location, so nearby places won't come first.", retry: true }
}

const distance = (m) => (m == null ? '' : m < 1000 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toFixed(1)} km`)

export default function NewChallenge({ friendId }) {
  const { me, people, friends, refresh } = useData()
  const [picked, setPicked] = useState(friendId)
  const friend = picked ?? (friends.length === 1 ? friends[0] : null)
  // Phone location: puts nearby places first and places the pin on the in-app map.
  const [spot, setSpot] = useState({ state: 'locating' })
  const coords = useRef()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [searching, setSearching] = useState(false)
  const [searchError, setSearchError] = useState()
  const [place, setPlace] = useState(null) // { id, name, detail }; id is null for a typed name
  const [refocus, setRefocus] = useState(false)
  // randomUUID only exists on https and localhost; any unique string works as a session token.
  const [session] = useState(() => crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState()

  const locate = useCallback(() => {
    setSpot({ state: 'locating' })
    if (!window.isSecureContext || !navigator.geolocation) {
      setSpot({ state: 'failed', ...locationProblem() })
      return
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        coords.current = position.coords
        setSpot({ state: 'found' })
      },
      (e) => setSpot({ state: 'failed', ...locationProblem(e) }),
      // Low accuracy lets laptops use Wi-Fi positioning; it only needs to be roughly right.
      { enableHighAccuracy: false, timeout: 15000, maximumAge: 60000 },
    )
  }, [])

  useEffect(locate, [locate])

  // Search 300 ms after typing stops, so each keystroke isn't a billed request. Location is read
  // from a ref, so a late location fix doesn't re-run the search and reorder rows under a thumb.
  useEffect(() => {
    if (place || query.trim().length < 2) {
      setResults([])
      setSearching(false)
      return
    }
    let current = true
    setSearching(true)
    const timer = setTimeout(() => {
      const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error('Search timed out')), 8000))
      Promise.race([searchPlaces(query.trim(), coords.current, session), timeout]).then(
        (found) => {
          if (!current) return
          // Nearest first; results without a distance keep Google's order after them.
          setResults([...found].sort((a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity)))
          setSearchError()
          setSearching(false)
        },
        (e) => {
          if (!current) return
          console.error(e)
          setResults([])
          setSearchError("Restaurant search isn't working right now. You can still use the name as typed.")
          setSearching(false)
        },
      )
    }, 300)
    return () => {
      current = false
      clearTimeout(timer)
    }
  }, [query, place, session])

  function pick(p) {
    setPlace(p)
    setSearchError()
    setRefocus(false)
  }

  const ready = friend && place

  async function send() {
    setBusy(true)
    setError()
    const { data, error } = await supabase
      .from('rounds')
      .insert({
        restaurant: place.name,
        place_id: place.id,
        lat: coords.current?.latitude,
        lng: coords.current?.longitude,
        player_a: me,
        player_b: friend,
        result: 'invited',
      })
      .select()
      .single()
    if (error) {
      console.error(error)
      setError("Couldn't send the challenge. Check your connection and try again.")
      setBusy(false)
      return
    }
    await refresh()
    location.replace(`#/round/${data.id}`)
  }

  return (
    <main className="screen with-action">
      <header className="bar">
        <a className="icon-btn" href="#/" aria-label="Back">
          <Icon name="back" />
        </a>
        <h1 className="title">New challenge</h1>
      </header>

      <section className="card">
        <h2>Who</h2>
        {friends.length === 0 ? (
          <p className="muted">
            Add a friend first. <a href="#/friends">Go to Friends</a>
          </p>
        ) : (
          <div className="pick-friends" role="radiogroup" aria-label="Friend to challenge">
            {friends.map((f) => (
              <motion.button
                key={f}
                role="radio"
                aria-checked={friend === f}
                className="pick-friend"
                onClick={() => setPicked(f)}
                whileTap={{ scale: 0.94 }}
              >
                <Avatar person={people[f]} size={56} />
                <span>{people[f]?.name}</span>
              </motion.button>
            ))}
          </div>
        )}
      </section>

      <section className="card where">
        <h2>Where</h2>
        {spot.state === 'failed' && !place && query.trim().length > 0 && (
          <p className="muted">
            {spot.text}{' '}
            {spot.retry && (
              <button className="link-btn" onClick={locate}>
                Try again
              </button>
            )}
          </p>
        )}

        <AnimatePresence mode="wait" initial={false}>
          {place ? (
            <motion.div
              key="picked"
              className="place-picked"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <span className="place-icon" aria-hidden="true">
                <Icon name="pin" />
              </span>
              <span className="place-text">
                <strong>{place.name}</strong>
                <small>{place.id ? place.detail : 'You typed this name, so Google Maps will search for it.'}</small>
              </span>
              <button
                className="btn small"
                aria-label="Change restaurant"
                autoFocus
                onClick={() => {
                  setPlace(null)
                  setRefocus(true)
                }}
              >
                Change
              </button>
            </motion.div>
          ) : (
            <motion.div key="search" className="stack" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <label className="field">
                Restaurant
                <span className="search-field">
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    // Bring the field to the top so results stay above the phone keyboard.
                    onFocus={(e) => e.target.closest('.card').scrollIntoView({ block: 'start', behavior: 'smooth' })}
                    onKeyDown={(e) => {
                      if (e.key !== 'Enter') return
                      if (results.length) pick(results[0])
                      else e.target.blur()
                    }}
                    placeholder="Search for the restaurant"
                    autoComplete="off"
                    enterKeyHint="search"
                    maxLength={100}
                    autoFocus={refocus}
                  />
                  {searching && <span className="spinner small" role="progressbar" aria-label="Searching" />}
                </span>
              </label>
              <p className="sr-only" aria-live="polite">
                {searching ? 'Searching' : query.trim().length > 1 ? `${results.length} restaurants found` : ''}
              </p>
              {searchError && (
                <p className="error" role="alert">
                  {searchError}
                </p>
              )}
              {results.length > 0 && (
                <>
                  <ul className="place-list" aria-label="Matching restaurants">
                    {results.map((r) => (
                      <li key={r.id}>
                        <motion.button className="place-option" onClick={() => pick(r)} whileTap={{ scale: 0.98 }}>
                          <Icon name="map" />
                          <span className="place-text">
                            <strong>{r.name}</strong>
                            <small>{r.detail}</small>
                          </span>
                          {r.distance != null && <span className="place-distance num">{distance(r.distance)}</span>}
                        </motion.button>
                      </li>
                    ))}
                  </ul>
                  <p className="attribution">Google Maps</p>
                </>
              )}
              {query.trim().length > 1 && (
                <button className="link-btn" onClick={() => pick({ id: null, name: query.trim(), detail: '' })}>
                  Can't find it? Use “{query.trim()}” as typed
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {place && spot.state === 'failed' && <p className="muted">Without your location, this match won't get a pin on the Map tab.</p>}
      </section>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      <div className="action-dock">
        <motion.button className="btn primary wide" disabled={!ready || busy} onClick={send} whileTap={{ scale: 0.97 }}>
          {busy ? 'Sending…' : friend ? `Challenge ${people[friend]?.name ?? 'friend'}` : 'Send challenge'}
        </motion.button>
        {!ready && <p className="muted center">{!friend ? 'Pick who to challenge.' : 'Pick the restaurant.'}</p>}
      </div>
    </main>
  )
}
