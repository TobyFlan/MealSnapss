import { useEffect, useId, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { day } from './lib'

function useWidth(ref) {
  const [width, setWidth] = useState(0)
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [ref])
  return width
}

const H = 200
const PAD = { top: 16, right: 12, bottom: 28, left: 12 }

// A running total over matches: blue above zero (ahead), red below (behind).
// Tap or hover a point for that match.
export default function RunningChart({ points, format, label, ahead, behind }) {
  const box = useRef()
  const width = useWidth(box)
  const clip = useId()
  const [active, setActive] = useState(points.length - 1)

  const values = [0, ...points.map((p) => p.y)]
  let [lo, hi] = [Math.min(...values), Math.max(...values)]
  if (lo === hi) [lo, hi] = [lo - 1, hi + 1]
  const innerW = Math.max(0, width - PAD.left - PAD.right)
  const x = (i) => PAD.left + (points.length === 1 ? innerW / 2 : (i * innerW) / (points.length - 1))
  const y = (v) => PAD.top + ((hi - v) * (H - PAD.top - PAD.bottom)) / (hi - lo)
  const zero = y(0)

  const line = points.map((p, i) => `${i ? 'L' : 'M'}${x(i)},${y(p.y)}`).join('')
  const area = `${line}L${x(points.length - 1)},${zero}L${x(0)},${zero}Z`
  const shown = points[Math.min(active, points.length - 1)]
  const step = innerW / Math.max(1, points.length - 1)

  return (
    <figure className="chart">
      <figcaption className="chart-legend">
        {points.some((p) => p.y > 0) && (
          <span>
            <i className="key key-ahead" /> {ahead}
          </span>
        )}
        {points.some((p) => p.y < 0) && (
          <span>
            <i className="key key-behind" /> {behind}
          </span>
        )}
      </figcaption>
      <div className="chart-box" ref={box}>
        {width > 0 && (
          <svg width={width} height={H} role="group" aria-label={label}>
            <defs>
              <clipPath id={`${clip}-up`}>
                <rect x="0" y="0" width={width} height={zero} />
              </clipPath>
              <clipPath id={`${clip}-down`}>
                <rect x="0" y={zero} width={width} height={H - zero} />
              </clipPath>
            </defs>
            <path d={area} className="area-ahead" clipPath={`url(#${clip}-up)`} />
            <path d={area} className="area-behind" clipPath={`url(#${clip}-down)`} />
            <line className="zero" x1={PAD.left} x2={width - PAD.right} y1={zero} y2={zero} />
            <text className="axis" x={PAD.left} y={H - 8}>
              {day(points[0].round.created_at)}
            </text>
            {points.length > 1 && (
              <text className="axis" x={width - PAD.right} y={H - 8} textAnchor="end">
                {day(points.at(-1).round.created_at)}
              </text>
            )}
            {['up', 'down'].map((side) => (
              <motion.path
                key={line + side}
                d={line}
                className={`line line-${side === 'up' ? 'ahead' : 'behind'}`}
                clipPath={`url(#${clip}-${side})`}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.7, ease: [0.2, 0, 0, 1] }}
              />
            ))}
            {points.map((p, i) => (
              <circle
                key={p.round.id}
                cx={x(i)}
                cy={y(p.y)}
                r={i === active ? 6 : 4}
                className={`dot ${p.y >= 0 ? 'dot-ahead' : 'dot-behind'}`}
              />
            ))}
            {points.map((p, i) => (
              <rect
                key={`hit-${p.round.id}`}
                x={x(i) - Math.max(step, 24) / 2}
                y="0"
                width={Math.max(step, 24)}
                height={H}
                fill="transparent"
                className="hit"
                data-i={i}
                tabIndex={i === Math.min(active, points.length - 1) ? 0 : -1}
                role="button"
                aria-label={`${p.round.restaurant}, ${day(p.round.created_at)}: ${format(p.y)}. Arrow keys move between matches.`}
                onPointerEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onClick={() => setActive(i)}
                onKeyDown={(e) => {
                  const to = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : null
                  if (to === null || to < 0 || to >= points.length) return
                  e.preventDefault()
                  setActive(to)
                  e.currentTarget.parentNode.querySelector(`[data-i="${to}"]`)?.focus()
                }}
              />
            ))}
          </svg>
        )}
      </div>
      {shown && (
        <p className="chart-readout" aria-live="polite">
          <strong className="num">{format(shown.y)}</strong>
          <span className="muted">
            after {shown.round.restaurant}, {day(shown.round.created_at)}
          </span>
        </p>
      )}
    </figure>
  )
}
