import { useState } from 'react'
import { AnimatePresence, animate, motion, useMotionValue, useTransform } from 'motion/react'
import { useData } from './data'
import { billDue, day, deleteRound, money, month, needsAttention, opponentOf, sides } from './lib'
import Icon from './Icon'
import ConfirmSheet from './Sheet'

function status(r, me) {
  if (r.result === 'invited') return r.player_a === me ? 'Waiting' : 'Challenged'
  if (r.result === 'pending') return 'Live'
  if (r.result === 'void') return 'Tie'
  if (billDue(r, me)) return 'Bill due'
  return sides(r, me)[0].won ? 'Won' : 'Lost'
}

// The food leads the row: the winning photo, else mine, else theirs.
function thumbnail(r, me) {
  const [mine, theirs] = sides(r, me)
  return [mine, theirs].find((s) => s.won)?.url ?? mine.url ?? theirs.url
}

const REVEAL = 88 // px a row slides left to show its delete button

function MatchRow({ round: r, onDelete, order }) {
  const { me, people } = useData()
  const x = useMotionValue(0)
  // Hidden until the row moves, so its red never shows at the card's rounded edges.
  const reveal = useTransform(x, [-24, -1, 0], [1, 1, 0])
  const label = status(r, me)
  const opponent = people[opponentOf(r, me)]
  const thumb = thumbnail(r, me)

  return (
    <motion.li className="row-wrap" style={{ '--i': Math.min(order, 8) }} layout exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.25 }}>
      {/* Swipe-only shortcut; keyboard and screen-reader users delete from the match screen. */}
      <motion.button className="row-delete" style={{ opacity: reveal }} onClick={onDelete} tabIndex={-1} aria-hidden="true">
        <Icon name="trash" />
      </motion.button>
      <motion.a
        className="row"
        href={`#/round/${r.id}`}
        drag="x"
        dragDirectionLock
        dragConstraints={{ left: -REVEAL, right: 0 }}
        dragElastic={0.08}
        style={{ x }}
        onDragEnd={(_, info) => animate(x, info.offset.x < -REVEAL / 2 ? -REVEAL : 0, { type: 'spring', stiffness: 500, damping: 40 })}
        onClick={(e) => {
          // A tap on a swiped-open row closes it instead of opening the match.
          if (x.get() !== 0) {
            e.preventDefault()
            animate(x, 0)
          }
        }}
      >
        {thumb ? (
          <motion.img className="row-thumb" layoutId={`photo-${r.id}`} src={thumb} alt="" />
        ) : (
          <span className="row-thumb row-thumb-empty" aria-hidden="true">
            <Icon name="image" />
          </span>
        )}
        <span className="row-main">
          <strong>{r.restaurant}</strong>
          <span className="row-sub">
            vs {opponent?.name ?? 'Friend'} · {day(r.created_at)}
          </span>
        </span>
        <span className="row-end">
          <span className={`pill pill-${label.toLowerCase().replace(' ', '-')}`}>
            {label === 'Live' && <span className="live-dot" aria-hidden="true" />}
            {label}
          </span>
          {r.bill_twd != null && r.result !== 'void' && (
            <span className="row-amount num" aria-label={`Settled, ${money(r.bill_twd)}`}>
              <Icon name="check" size={12} />
              {money(r.bill_twd)}
            </span>
          )}
        </span>
      </motion.a>
    </motion.li>
  )
}

export default function Matches() {
  const { me, rounds, friends, error, refresh } = useData()
  const [deleting, setDeleting] = useState()

  const now = (rounds ?? []).filter((r) => needsAttention(r, me))
  // Rounds arrive newest first, so each month's matches are consecutive.
  const months = []
  for (const r of (rounds ?? []).filter((r) => !needsAttention(r, me))) {
    const name = month(r.created_at)
    if (months.at(-1)?.[0] === name) months.at(-1)[1].push(r)
    else months.push([name, [r]])
  }

  return (
    <main className="screen">
      <header className="page-head">
        <h1>Matches</h1>
      </header>

      {error && (
        <p className="error" role="alert">
          Couldn't load your matches. Check your connection; the app keeps trying.
        </p>
      )}
      {!rounds && !error && <p className="muted">Loading…</p>}

      {rounds?.length === 0 && (
        <div className="empty">
          <span className="empty-icon" aria-hidden="true">
            <Icon name="image" size={32} />
          </span>
          <h2>No matches yet</h2>
          <ol className="rules">
            <li>You and a friend each photograph your own meal.</li>
            <li>Someone else picks the better-looking photo.</li>
            <li>The loser pays for both meals and enters the bill. A tie doesn't count.</li>
          </ol>
          {friends.length ? (
            <p className="muted">Tap Challenge next time you eat out with a friend.</p>
          ) : (
            <>
              <p className="muted">Add a friend with their code, then challenge them next time you eat out.</p>
              <a className="btn primary" href="#/friends">
                Add a friend
              </a>
            </>
          )}
        </div>
      )}

      {now.length > 0 && (
        <section className="group">
          <h2 className="label">Now</h2>
          <ul className="rows">
            <AnimatePresence initial={false}>
              {now.map((r, i) => (
                <MatchRow key={r.id} round={r} order={i} onDelete={() => setDeleting(r)} />
              ))}
            </AnimatePresence>
          </ul>
        </section>
      )}

      {months.map(([name, list]) => (
        <section key={name} className="group">
          <h2 className="label">{name}</h2>
          <ul className="rows">
            <AnimatePresence initial={false}>
              {list.map((r, i) => (
                <MatchRow key={r.id} round={r} order={i} onDelete={() => setDeleting(r)} />
              ))}
            </AnimatePresence>
          </ul>
        </section>
      ))}

      <ConfirmSheet
        open={!!deleting}
        title={
          deleting?.result === 'invited'
            ? deleting.player_b === me
              ? 'Decline this challenge?'
              : 'Cancel this challenge?'
            : 'Delete this match?'
        }
        body={
          deleting?.result === 'invited'
            ? 'It disappears for both of you.'
            : "It's removed for both of you, along with its photos and bill."
        }
        confirm={
          deleting?.result === 'invited' ? (deleting.player_b === me ? 'Decline' : 'Cancel challenge') : 'Delete match'
        }
        busyLabel={deleting?.result === 'invited' ? (deleting.player_b === me ? 'Declining…' : 'Cancelling…') : 'Deleting…'}
        onClose={() => setDeleting()}
        onConfirm={async () => {
          await deleteRound(deleting.id)
          setDeleting()
          await refresh()
        }}
      />
    </main>
  )
}
