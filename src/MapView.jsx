import { useEffect, useRef, useState } from 'react'
import { APIProvider, AdvancedMarker, InfoWindow, Map as GoogleMap, Pin, useMap, useMapsLibrary } from '@vis.gl/react-google-maps'
import { useData } from './data'
import { day, mapsUrl, sides } from './lib'

const KEY = import.meta.env.VITE_GOOGLE_MAPS_KEY
// A Map ID from Google Cloud (Map management). DEMO_MAP_ID works for testing.
const MAP_ID = import.meta.env.VITE_GOOGLE_MAP_ID || 'DEMO_MAP_ID'
const colour = { win: '#0b57d0', loss: '#b3261e', other: '#747775' }
const TAIWAN = { lat: 23.7, lng: 121 }

// Restaurant locations from Google, looked up when the map opens. Google's terms don't allow
// storing them permanently, so this cache lives only for the session.
const located = new Map()

function useRestaurantSpots(rounds) {
  const places = useMapsLibrary('places')
  const [spots, setSpots] = useState({})

  useEffect(() => {
    if (!places) return
    let live = true
    const todo = rounds.filter((r) => r.place_id && !located.has(r.place_id))
    Promise.all(
      todo.map(async (r) => {
        try {
          const place = new places.Place({ id: r.place_id })
          await place.fetchFields({ fields: ['location'] })
          located.set(r.place_id, place.location.toJSON())
        } catch {
          located.set(r.place_id, null) // fall back to where the phone was
        }
      }),
    ).then(() => live && setSpots(Object.fromEntries(located)))
    return () => {
      live = false
    }
  }, [places, rounds])

  return spots
}

// Where the phone is: { lat, lng }, 'none' when location is off or unavailable, or null while asking.
function useHere() {
  const [here, setHere] = useState(null)
  useEffect(() => {
    if (!window.isSecureContext || !navigator.geolocation) return setHere('none')
    navigator.geolocation.getCurrentPosition(
      (p) => setHere({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => setHere('none'),
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 },
    )
  }, [])
  return here
}

function Pins({ rounds, me, people }) {
  const map = useMap()
  const spots = useRestaurantSpots(rounds)
  const here = useHere()
  const centred = useRef(false)
  const [open, setOpen] = useState(null)

  // The restaurant itself when Google knows it, else where the phone was when the match started.
  const pins = rounds
    .map((r) => ({ r, at: (r.place_id && spots[r.place_id]) || (r.lat != null ? { lat: r.lat, lng: r.lng } : null) }))
    .filter((p) => p.at)

  // Open on the player's surroundings; once centred there, later pin updates don't move the map.
  useEffect(() => {
    if (!map || !here || here === 'none' || centred.current) return
    centred.current = true
    map.setCenter(here)
    map.setZoom(15)
  }, [map, here])

  // Without a location, fit every pin instead.
  const key = pins.map((p) => `${p.r.id}${p.at.lat}`).join()
  useEffect(() => {
    if (!map || here !== 'none' || !pins.length) return
    const bounds = new window.google.maps.LatLngBounds()
    for (const p of pins) bounds.extend(p.at)
    map.fitBounds(bounds, 64)
    if (pins.length === 1) map.setZoom(16)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, key, here])

  const you = here && here !== 'none' && (
    <AdvancedMarker key="you" position={here} title="You are here" zIndex={0}>
      <span className="you-dot" />
    </AdvancedMarker>
  )

  return [you, ...pins.map(({ r, at }) => {
    const winner = sides(r, me).find((s) => s.won)
    const kind = winner ? (winner.id === me ? 'win' : 'loss') : 'other'
    const result =
      r.result === 'invited' ? 'Waiting to start'
      : r.result === 'pending' ? 'In progress'
      : winner ? `${winner.id === me ? 'You' : (people[winner.id]?.name ?? 'Friend')} won`
      : 'Tie'
    return (
      <AdvancedMarker key={r.id} position={at} title={`${r.restaurant}, ${result}`} onClick={() => setOpen(r.id)}>
        <Pin background={colour[kind]} borderColor="#ffffff" glyphColor="#ffffff" />
        {open === r.id && (
          <InfoWindow position={at} onCloseClick={() => setOpen(null)} headerDisabled>
            <div className="popup">
              <a className="popup-title" href={`#/round/${r.id}`}>
                {r.restaurant}
              </a>
              <p>
                {day(r.created_at)} · {result}
              </p>
              <a href={mapsUrl(r)} target="_blank" rel="noreferrer">
                Open in Google Maps
              </a>
            </div>
          </InfoWindow>
        )}
      </AdvancedMarker>
    )
  })]
}

export default function MapView() {
  const { me, people, rounds } = useData()
  const mappable = (rounds ?? []).filter((r) => r.place_id || r.lat != null)

  return (
    <main className="map-screen">
      {KEY ? (
        <APIProvider apiKey={KEY}>
          <GoogleMap
            className="map"
            mapId={MAP_ID}
            defaultCenter={TAIWAN}
            defaultZoom={7}
            gestureHandling="greedy"
            disableDefaultUI
            clickableIcons={false}
          >
            <Pins rounds={mappable} me={me} people={people} />
          </GoogleMap>
        </APIProvider>
      ) : (
        <div className="map" />
      )}
      <header className="map-head">
        <h1>Map</h1>
        <p className="map-legend">
          <span>
            <i className="key key-ahead" /> Won
          </span>
          <span>
            <i className="key key-behind" /> Lost
          </span>
          <span>
            <i className="key key-other" /> Tie or not finished
          </span>
        </p>
      </header>
      {!KEY && <p className="map-status">The map needs a Google Maps key. See "Map (browser key)" in the README.</p>}
      {KEY && rounds && !mappable.length && <p className="map-status">No matches with a location yet.</p>}
    </main>
  )
}
