import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useData } from './data'
import { day, mapsUrl, sides } from './lib'

function el(tag, props, ...children) {
  const node = Object.assign(document.createElement(tag), props)
  node.append(...children)
  return node
}

const colour = { win: '#0b57d0', loss: '#b3261e', other: '#747775' }

export default function MapView() {
  const { me, people, rounds } = useData()
  const container = useRef()
  const map = useRef()
  const placed = (rounds ?? []).filter((r) => r.lat != null)

  useEffect(() => {
    map.current = L.map(container.current, { zoomControl: false }).setView([23.7, 121], 7)
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map.current)
    map.current.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>')
    // Top right, under the header, so the live banner and buttons at the bottom never cover the credit.
    map.current.attributionControl.setPosition('topright')
    return () => map.current.remove()
  }, [])

  // Redraw markers when matches change; only refit the view the first time there are any.
  const fitted = useRef(false)
  const key = placed.map((r) => r.id + r.result).join()
  useEffect(() => {
    const layer = L.layerGroup().addTo(map.current)
    for (const r of placed) {
      const won = sides(r, me)[0].won
      const kind = r.result === 'void' || r.result === 'invited' || r.result === 'pending' ? 'other' : won ? 'win' : 'loss'
      const winner = sides(r, me).find((s) => s.won)
      const result =
        r.result === 'invited' ? 'Waiting to start'
        : r.result === 'pending' ? 'In progress'
        : winner ? `${winner.id === me ? 'You' : (people[winner.id]?.name ?? 'Friend')} won`
        : 'Tie'
      // Built as DOM nodes so restaurant names are never parsed as HTML.
      const popup = el(
        'div',
        { className: 'popup' },
        el('a', { href: `#/round/${r.id}`, className: 'popup-title', textContent: r.restaurant }),
        el('p', { textContent: `${day(r.created_at)} · ${result}` }),
        el('a', { href: mapsUrl(r), target: '_blank', rel: 'noreferrer', textContent: 'Open in Google Maps' }),
      )
      const marker = L.circleMarker([r.lat, r.lng], { radius: 10, color: '#ffffff', weight: 3, fillColor: colour[kind], fillOpacity: 1 })
        .bindPopup(popup, { closeButton: false })
        .addTo(layer)
      // Leaflet draws circle markers as SVG paths, which keyboards can't reach on their own.
      const pin = marker.getElement()
      if (pin) {
        pin.setAttribute('tabindex', '0')
        pin.setAttribute('role', 'button')
        pin.setAttribute('aria-label', `${r.restaurant}, ${day(r.created_at)}, ${result}`)
        pin.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            marker.openPopup()
          }
        })
      }
    }
    if (placed.length && !fitted.current) {
      map.current.fitBounds(placed.map((r) => [r.lat, r.lng]), { padding: [64, 64], maxZoom: 16 })
      fitted.current = true
    }
    return () => layer.remove()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, me, people])

  return (
    <main className="map-screen">
      <div className="map" ref={container} />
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
      {rounds && !placed.length && <p className="map-status">No matches with a location yet.</p>}
    </main>
  )
}
