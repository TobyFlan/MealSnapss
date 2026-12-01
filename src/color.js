import { useEffect, useState } from 'react'

// A Material You-style tonal palette taken from a meal photo: the photo's most colourful hue,
// at fixed lightness steps so text on top always keeps its contrast.
const cache = new Map()

function hueOf(url) {
  return new Promise((resolve) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      try {
        const size = 24
        const canvas = document.createElement('canvas')
        canvas.width = canvas.height = size
        const ctx = canvas.getContext('2d', { willReadFrequently: true })
        ctx.drawImage(img, 0, 0, size, size)
        const px = ctx.getImageData(0, 0, size, size).data
        // Average hue, weighted by how saturated each pixel is, so grey plates and tables don't win.
        let x = 0
        let y = 0
        let weight = 0
        for (let i = 0; i < px.length; i += 4) {
          const [r, g, b] = [px[i] / 255, px[i + 1] / 255, px[i + 2] / 255]
          const max = Math.max(r, g, b)
          const min = Math.min(r, g, b)
          const sat = max - min
          if (sat < 0.12) continue
          let h = max === r ? (g - b) / sat : max === g ? 2 + (b - r) / sat : 4 + (r - g) / sat
          h = (h * 60 + 360) % 360
          const rad = (h * Math.PI) / 180
          x += Math.cos(rad) * sat
          y += Math.sin(rad) * sat
          weight += sat
        }
        resolve(weight ? Math.round(((Math.atan2(y, x) * 180) / Math.PI + 360) % 360) : null)
      } catch {
        resolve(null) // the image host didn't allow reading pixels
      }
    }
    img.onerror = () => resolve(null)
    img.src = url
  })
}

export function paletteFor(hue) {
  return {
    container: `hsl(${hue} 70% 90%)`,
    onContainer: `hsl(${hue} 60% 14%)`,
    strong: `hsl(${hue} 65% 28%)`,
    tint: `hsl(${hue} 45% 96%)`,
  }
}

// Returns the palette for a photo, or null while loading or when no colour could be read.
export function useMealColor(url) {
  const [hue, setHue] = useState(() => (url ? (cache.get(url) ?? null) : null))
  useEffect(() => {
    if (!url) return
    if (cache.has(url)) {
      setHue(cache.get(url))
      return
    }
    let live = true
    hueOf(url).then((h) => {
      cache.set(url, h)
      if (live) setHue(h)
    })
    return () => {
      live = false
    }
  }, [url])
  return hue === null ? null : paletteFor(hue)
}

// Each player picks a colour on Friends; until they do, one is chosen from their id. None of these
// is the win blue or loss red, and white initials stay above 6:1 on all of them.
export const playerColors = {
  purple: '#6f43c0',
  teal: '#006a6a',
  amber: '#8a4b00',
  magenta: '#a0306b',
  olive: '#556200',
  slate: '#4f5b66',
}

function hash(text = '') {
  let h = 0
  for (const c of text) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return h
}

export function colorOf(person) {
  const keys = Object.keys(playerColors)
  return playerColors[person?.color] ?? playerColors[keys[hash(person?.id) % keys.length]]
}
