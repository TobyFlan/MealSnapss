import { useEffect, useState } from 'react'
import { AnimatePresence, animate, motion, useReducedMotion } from 'motion/react'
import { useData } from './data'
import { biggestBill, money, opponentOf, sides, streak, tally, timeline } from './lib'
import Avatar from './Avatar'
import RunningChart from './Chart'

const signed = (n, fmt = String) => (n > 0 ? `+${fmt(n)}` : n < 0 ? `−${fmt(-n)}` : fmt(0))

const counted = (n) => ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'][n] ?? String(n)

// Numbers count up from zero when a tile appears; reduced motion shows the final value straight away.
function CountUp({ value, format = String }) {
  const reduce = useReducedMotion()
  const [shown, setShown] = useState(reduce ? value : 0)
  useEffect(() => {
    if (reduce) return setShown(value)
    const controls = animate(0, value, { duration: 0.6, ease: [0.2, 0, 0, 1], onUpdate: (v) => setShown(Math.round(v)) })
    return () => controls.stop()
  }, [value, reduce])
  return format(shown)
}

function Tile({ tone, value, label }) {
  return (
    <div className="tile">
      <strong className={`tile-value num ${tone ?? ''}`}>{value}</strong>
      <span className="tile-label">{label}</span>
    </div>
  )
}

function Wins({ rounds, me, friend, rivals, people }) {
  const t = tally(rounds, me, friend)
  const run = friend ? streak(rounds, me, friend) : null
  // Your winning photos, newest first.
  const plates = timeline(rounds, me, friend)
    .filter((p) => p.won && sides(p.round, me)[0].url)
    .map((p) => p.round)
    .reverse()
    .slice(0, 9)
  const points = timeline(rounds, me, friend).filter((p) => p.won !== null)
  const recent = timeline(rounds, me, friend).slice(-12)

  return (
    <>
      <div className="tiles">
        <Tile tone="t-ahead" value={<CountUp value={t.wins} />} label={t.wins === 1 ? 'Win' : 'Wins'} />
        <Tile tone="t-behind" value={<CountUp value={t.losses} />} label={t.losses === 1 ? 'Loss' : 'Losses'} />
        <Tile value={<CountUp value={t.ties} />} label={t.ties === 1 ? 'Tie' : 'Ties'} />
      </div>

      {friend && run?.count >= 2 && (
        <p className="muted">
          {run.who === 'me'
            ? `You've won the last ${counted(run.count)} against ${people[friend]?.name ?? 'them'}.`
            : `${people[friend]?.name ?? 'Your friend'} has won the last ${counted(run.count)}.`}
        </p>
      )}

      {plates.length > 0 && (
        <section className="card">
          <h2>Your winning meals</h2>
          <ul className="plates">
            {plates.map((r) => (
              <li key={r.id}>
                <a href={`#/round/${r.id}`} aria-label={`${r.restaurant}, your winning meal`}>
                  <img src={sides(r, me)[0].url} alt="" loading="lazy" />
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="card">
        <h2>Lead over time</h2>
        {points.length ? (
          <RunningChart
            points={points.map((p) => ({ y: p.lead, round: p.round }))}
            format={(v) => (v === 0 ? 'Even' : `${signed(v)} ${Math.abs(v) === 1 ? 'win' : 'wins'}`)}
            label="Wins minus losses after each match"
            ahead="You're ahead"
            behind="You're behind"
          />
        ) : (
          <p className="muted">Finish a match to start the chart.</p>
        )}
      </section>

      {recent.length > 0 && (
        <section className="card">
          <h2>Recent form</h2>
          <ol className="form-strip" aria-label="Recent results, oldest first">
            {recent.map((p) => (
              <li
                key={p.round.id}
                className={p.won === null ? 'f-tie' : p.won ? 'f-win' : 'f-loss'}
                title={`${p.round.restaurant}: ${p.won === null ? 'tie' : p.won ? 'won' : 'lost'}`}
              >
                {p.won === null ? 'T' : p.won ? 'W' : 'L'}
              </li>
            ))}
          </ol>
        </section>
      )}

      {!friend && rivals.length > 1 && (
        <section className="card">
          <h2>By friend</h2>
          <ul className="by-friend">
            {rivals.map((f) => {
              const r = tally(rounds, me, f)
              return (
                <li key={f}>
                  <Avatar person={people[f]} size={32} />
                  <span className="bf-name">{people[f]?.name}</span>
                  <span className="split" aria-hidden="true">
                    <span className="split-win" style={{ flexGrow: r.wins }} />
                    <span className="split-loss" style={{ flexGrow: r.losses }} />
                  </span>
                  <span className="num bf-value">
                    {r.wins}–{r.losses}
                  </span>
                </li>
              )
            })}
          </ul>
        </section>
      )}
    </>
  )
}

function Money({ rounds, me, friend, rivals, people }) {
  const t = tally(rounds, me, friend)
  const net = t.theirPaid - t.myPaid
  const points = timeline(rounds, me, friend).filter((p) => p.bill !== null)
  // Bills saved while the exchange-rate service was down are converted on a later refresh.
  const waiting = timeline(rounds, me, friend).filter((p) => p.won !== null && p.round.bill_amount != null && p.bill === null).length
  const top = biggestBill(rounds, me, friend)
  const nets = rivals.map((f) => {
    const r = tally(rounds, me, f)
    return [f, r.theirPaid - r.myPaid]
  })
  const widest = Math.max(1, ...nets.map(([, n]) => Math.abs(n)))

  return (
    <>
      {/* Money needs more room than counts: the balance gets a full row, the two totals share the next. */}
      <div className="tiles money">
        <Tile
          tone={net > 0 ? 't-ahead' : net < 0 ? 't-behind' : undefined}
          value={net === 0 ? money(0) : signed(net, money)}
          label={net > 0 ? 'Ahead' : net < 0 ? 'Behind' : 'Even'}
        />
        <Tile value={<CountUp value={t.myPaid} format={money} />} label="You paid" />
        <Tile value={<CountUp value={t.theirPaid} format={money} />} label={friend ? `${people[friend]?.name} paid` : 'Friends paid'} />
      </div>

      {top && (
        <p className="muted num">
          Biggest bill so far: {money(top.bill)} at {top.round.restaurant}, paid by{' '}
          {top.won ? (people[opponentOf(top.round, me)]?.name ?? 'your friend') : 'you'}.
        </p>
      )}

      {waiting > 0 && (
        <p className="muted">
          {waiting === 1 ? '1 bill is' : `${waiting} bills are`} waiting for an exchange rate and not counted yet.
        </p>
      )}

      <section className="card">
        <h2>Balance over time</h2>
        {points.length ? (
          <RunningChart
            points={points.map((p) => ({ y: p.net, round: p.round }))}
            format={(v) => (v === 0 ? 'Even' : v > 0 ? `${money(v)} ahead` : `${money(-v)} behind`)}
            label="What friends paid minus what you paid, after each match, in TWD"
            ahead="They've paid more"
            behind="You've paid more"
          />
        ) : (
          <p className="muted">The chart starts once a bill is entered.</p>
        )}
      </section>

      {!friend && rivals.length > 1 && (
        <section className="card">
          <h2>By friend</h2>
          <ul className="by-friend">
            {nets.map(([f, n]) => (
              <li key={f}>
                <Avatar person={people[f]} size={32} />
                <span className="bf-name">{people[f]?.name}</span>
                <span className="diverge" aria-hidden="true">
                  <span
                    className={n >= 0 ? 'diverge-ahead' : 'diverge-behind'}
                    style={{ width: `${(Math.abs(n) / widest) * 50}%` }}
                  />
                </span>
                <span className="num bf-value">{signed(n, money)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}

export default function Stats() {
  const { me, rounds, people, friends } = useData()
  const [view, setView] = useState('wins')
  const [friend, setFriend] = useState(null)
  // Friends plus anyone you've played, so old opponents stay filterable.
  const rivals = [...new Set([...friends, ...(rounds ?? []).map((r) => opponentOf(r, me))])]
  const props = { rounds: rounds ?? [], me, friend, rivals, people }

  return (
    <main className="screen">
      <header className="page-head">
        <h1>Stats</h1>
      </header>

      <div
        className="segmented"
        role="tablist"
        aria-label="Stats view"
        onKeyDown={(e) => {
          if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
          const next = view === 'wins' ? 'money' : 'wins'
          setView(next)
          e.currentTarget.querySelector(`[data-view="${next}"]`)?.focus()
        }}
      >
        {[
          ['wins', 'Wins'],
          ['money', 'Money'],
        ].map(([key, name]) => (
          <button key={key} role="tab" data-view={key} aria-selected={view === key} tabIndex={view === key ? 0 : -1} onClick={() => setView(key)}>
            {view === key && <motion.span layoutId="seg-pill" className="seg-pill" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
            <span>{name}</span>
          </button>
        ))}
      </div>

      {rivals.length > 0 && (
        <div className="chips" role="group" aria-label="Filter by friend">
          {[null, ...rivals].map((f) => (
            <button key={f ?? 'all'} className="chip" aria-pressed={friend === f} onClick={() => setFriend(f)}>
              {f && <Avatar person={people[f]} size={24} />}
              {f ? (people[f]?.name ?? 'Friend') : 'All friends'}
            </button>
          ))}
        </div>
      )}

      <AnimatePresence mode="wait">
        <motion.div
          key={`${view}-${friend}`}
          className="stack"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {view === 'wins' ? <Wins {...props} /> : <Money {...props} />}
        </motion.div>
      </AnimatePresence>
    </main>
  )
}
