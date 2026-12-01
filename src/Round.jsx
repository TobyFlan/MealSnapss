import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { supabase } from './supabase'
import { useData } from './data'
import { day, deleteRound, friendly, mapsUrl, money, recordText, shrink, sides, streak, tally, toTwd, twdRates, userError } from './lib'
import { useMealColor } from './color'
import Avatar from './Avatar'
import Icon from './Icon'
import ConfirmSheet from './Sheet'
import Viewer from './Viewer'

// The currencies you're likely to need; "More…" opens the full list.
const counted = (n) => ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'][n] ?? String(n)

const common = ['TWD', 'JPY', 'KRW', 'HKD', 'SGD', 'THB', 'USD', 'EUR', 'GBP']
const everyCurrency = [...new Set([...common, ...(Intl.supportedValuesOf?.('currency') ?? [])])]

function lastCurrency() {
  try {
    return localStorage.getItem('bill-currency') || 'TWD'
  } catch {
    return 'TWD'
  }
}


function Bill({ round, intro, onSaved }) {
  const [amount, setAmount] = useState(round.bill_amount ?? '')
  const [currency, setCurrency] = useState(round.bill_currency ?? lastCurrency)
  const [allCurrencies, setAllCurrencies] = useState(!common.includes(currency))
  const [rates, setRates] = useState()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState()

  // Rates for the live "≈ NT$" preview, so a bill in the wrong currency is caught before saving.
  useEffect(() => {
    twdRates().then(setRates, () => {})
  }, [])
  const preview = currency !== 'TWD' && rates && Number(amount) > 0 ? toTwd(Number(amount), currency, rates) : null

  async function save(e) {
    e.preventDefault()
    setBusy(true)
    setError()
    let twd = currency === 'TWD' ? Math.round(Number(amount)) : null
    try {
      if (twd === null) twd = toTwd(Number(amount), currency, rates ?? (await twdRates()))
    } catch {
      // Saved without the TWD value; it's converted on the next load.
    }
    const { error } = await supabase
      .from('rounds')
      .update({ bill_amount: Number(amount), bill_currency: currency, bill_twd: twd })
      .eq('id', round.id)
    setBusy(false)
    if (error) return setError(friendly(error, 'save the bill'))
    try {
      localStorage.setItem('bill-currency', currency)
    } catch {
      // Remembering the currency is a convenience only.
    }
    onSaved()
  }

  return (
    <form className="card" id="bill" onSubmit={save}>
      <h2>The bill</h2>
      <p className="muted">{intro}</p>
      <div className="bill-row">
        <input
          id="bill-amount"
          required
          type="number"
          inputMode="decimal"
          min="0.01"
          step="any"
          aria-label="Bill amount"
          placeholder="Amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
        <select
          aria-label="Currency"
          value={currency}
          onChange={(e) => (e.target.value === 'more' ? setAllCurrencies(true) : setCurrency(e.target.value))}
        >
          {(allCurrencies ? everyCurrency : common).map((c) => (
            <option key={c}>{c}</option>
          ))}
          {!allCurrencies && <option value="more">More…</option>}
        </select>
      </div>
      <p className="muted num" aria-live="polite">
        {preview != null
          ? `≈ ${money(preview)}`
          : currency === 'TWD'
            ? Number(amount) > 0
              ? money(Number(amount))
              : 'In New Taiwan dollars'
            : ''}
      </p>
      <button className="btn primary" disabled={busy}>
        {busy ? 'Saving…' : round.bill_amount == null ? 'Save bill' : 'Update bill'}
      </button>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </form>
  )
}

function Photo({ side, person, mine, live, uploading, onUpload, onOpen, layoutId }) {
  const name = person?.name ?? 'Friend'
  return (
    <motion.figure className={`slot${!live && !side.won ? ' lost' : ''}`} layout>
      {side.url ? (
        <button className="slot-photo" onClick={onOpen} aria-label={`Open ${mine ? 'your' : `${name}'s`} photo full screen`}>
          <motion.img layoutId={layoutId} src={side.url} alt="" />
        </button>
      ) : (
        <div className="slot-empty">{!mine && <p className="muted">Waiting for {name}'s photo</p>}</div>
      )}
      {mine && live && (
        <label className={side.url ? 'slot-replace' : 'slot-add'}>
          <input type="file" accept="image/*" disabled={!!uploading} onChange={(e) => e.target.files[0] && onUpload(e.target.files[0])} />
          <Icon name="image" />
          {uploading ? 'Uploading…' : side.url ? 'Replace' : 'Add your photo'}
        </label>
      )}
      <figcaption>
        <Avatar person={person} size={28} />
        {mine ? 'You' : name}
        {side.won && <span className="win-badge">Winner</span>}
      </figcaption>
    </motion.figure>
  )
}

export default function Round({ id }) {
  const { me, people, rounds, refresh } = useData()
  const round = rounds?.find((r) => r.id === id)
  const [viewing, setViewing] = useState(null)
  const [confirming, setConfirming] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [confirmUndo, setConfirmUndo] = useState(false)
  const [error, setError] = useState()
  const [billInView, setBillInView] = useState(false)
  const [confirmTie, setConfirmTie] = useState(false)
  const [billOpen, setBillOpen] = useState(false)
  const [handoff, setHandoff] = useState(false)
  const [accepting, setAccepting] = useState(false)

  const palette = useMealColor(round ? sides(round, me).find((s) => s.won)?.url : null)
  useEffect(() => {
    if (!palette) return
    const meta = document.querySelector('meta[name="theme-color"]')
    const before = meta?.content
    // Through the token, so the page and the fade behind the pinned button both take the tint.
    document.documentElement.style.setProperty('--background', palette.tint)
    meta?.setAttribute('content', palette.tint)
    return () => {
      document.documentElement.style.removeProperty('--background')
      if (before) meta?.setAttribute('content', before)
    }
  }, [palette])

  // The pinned "Enter the bill" button steps aside once the bill form itself is on screen.
  const billFormShown = !!round && sides(round, me)[1].won && round.bill_amount == null
  useEffect(() => {
    const form = billFormShown && document.getElementById('bill')
    if (!form) return
    const observer = new IntersectionObserver(([entry]) => setBillInView(entry.isIntersecting), { threshold: 0.4 })
    observer.observe(form)
    return () => observer.disconnect()
  }, [billFormShown])

  // Returns 'ok', 'failed', 'gone' (the other player deleted the match), or, with `onlyIfLive`,
  // 'decided' when a verdict was already saved, e.g. by an earlier save that was slow to land.
  async function update(fields, what, onlyIfLive = false) {
    setError()
    let query = supabase.from('rounds').update(fields).eq('id', id)
    if (onlyIfLive) query = query.eq('result', 'pending')
    const { data, error } = await query.select('id')
    if (error) {
      setError(friendly(error, what))
      return 'failed'
    }
    await refresh()
    if (data?.length) return 'ok'
    if (!onlyIfLive) return 'gone'
    const { data: row } = await supabase.from('rounds').select('result').eq('id', id).maybeSingle()
    return row ? 'decided' : 'gone'
  }

  async function upload(side, file) {
    setUploading(true)
    setError()
    try {
      const path = `${id}/${me}-${Date.now()}.jpg`
      const result = await supabase.storage.from('photos').upload(path, await shrink(file), { contentType: 'image/jpeg' })
      if (result.error) throw result.error
      await update({ [side.key]: path }, 'add your photo')
    } catch (e) {
      setError(friendly(e, 'add your photo'))
    }
    setUploading(false)
  }


  const back = (
    <a className="icon-btn" href="#/" aria-label="Back to matches">
      <Icon name="back" />
    </a>
  )

  if (!rounds) return <main className="screen" />
  if (!round) {
    return (
      <main className="screen">
        <header className="bar">
          {back}
          <h1 className="title">Match not found</h1>
        </header>
        <p className="muted">It may have been deleted.</p>
      </main>
    )
  }

  const [mine, theirs] = sides(round, me)
  const opponent = people[theirs.id]
  const record = tally(rounds, me, theirs.id)
  const oppName = opponent?.name ?? 'Your friend'
  const winner = [mine, theirs].find((s) => s.won)
  const live = round.result === 'pending'
  const ready = round.photo_a && round.photo_b
  // Winner's photo on top once decided; your own on top while playing.
  const order = winner === theirs ? [theirs, mine] : [mine, theirs]
  const iOweBill = winner === theirs && round.bill_amount == null
  const incoming = round.result === 'invited' && round.player_b === me
  const paid = round.bill_amount != null
  const bill = paid && `${money(round.bill_amount, round.bill_currency)}${round.bill_currency !== 'TWD' && round.bill_twd != null ? ` (≈ ${money(round.bill_twd)})` : ''}`
  const payer = winner && (winner === mine ? oppName : 'You')
  const run = streak(rounds, me, theirs.id)
  // The same photo Matches uses as the row thumbnail, so it can grow into place.
  const thumbUrl = winner?.url ?? mine.url ?? theirs.url
  const undoneBy = round.undone_by && (round.undone_by === me ? 'You' : (people[round.undone_by]?.name ?? 'Your friend'))
  // The judge starts on a random photo, so the challenger's isn't always first.
  const judge = () => setViewing({ start: Math.round(Math.random()), judging: true })

  return (
    <main className={`screen${live || iOweBill || incoming ? ' with-action' : ''}`}>
      <header className="bar">
        {back}
        <h1 className="title">{round.restaurant}</h1>
        {!incoming && (
          <button className="icon-btn" aria-label="Delete this match" onClick={() => setConfirming(true)}>
            <Icon name="trash" />
          </button>
        )}
      </header>
      <p className="meta">
        <Avatar person={opponent} size={24} />
        vs {oppName} · {day(round.created_at)}
        <a className="meta-link" href={mapsUrl(round)} target="_blank" rel="noreferrer">
          Google Maps <Icon name="external" size={14} />
        </a>
      </p>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      <AnimatePresence mode="wait" initial={false}>
        {round.result === 'invited' ? (
          <motion.section key="invited" className="invite card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            {round.player_a === me ? (
              <span className="spinner" role="progressbar" aria-label="Waiting" />
            ) : (
              <Avatar person={opponent} size={64} />
            )}
            {round.player_a === me ? (
              <>
                <h2>Waiting for {oppName}</h2>
                <p className="muted">The match starts when they accept. If they're with you, they can accept on this phone.</p>
                <div className="invite-actions">
                  <button className="btn tonal" onClick={() => setHandoff(true)}>
                    Accept on this phone
                  </button>
                  <button className="btn" onClick={() => setConfirming(true)}>
                    Cancel challenge
                  </button>
                </div>
              </>
            ) : (
              <>
                <h2>{oppName} challenged you</h2>
                {run?.count >= 2 && (
                  <p className="muted">
                    {run.who === 'them'
                      ? `You've lost the last ${counted(run.count)} to ${oppName}.`
                      : `You've beaten ${oppName} the last ${counted(run.count)} times.`}
                  </p>
                )}
                <ol className="rules">
                  <li>You each photograph your own meal.</li>
                  <li>Someone else picks the better-looking photo.</li>
                  <li>The loser pays for both meals and enters the bill. A tie doesn't count.</li>
                </ol>
              </>
            )}
          </motion.section>
        ) : (
          <motion.div key="match" className="stack" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            {!live && (
              <section className={`verdict ${winner ? (winner === mine ? 'v-win' : 'v-loss') : 'v-tie'}`}>
                <h2>{winner ? (winner === mine ? 'You won' : `${oppName} won`) : "It's a tie"}</h2>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.p
                    key={paid ? 'paid' : 'due'}
                    className={`num verdict-line${paid && winner ? ' receipt' : ''}`}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25 }}
                  >
                    {paid && winner && (
                      <motion.span
                        className="settled"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.15, type: 'spring', stiffness: 420, damping: 18 }}
                        aria-hidden="true"
                      >
                        <Icon name="check" size={14} />
                      </motion.span>
                    )}
                    {!winner ? (
                      "This match doesn't count."
                    ) : paid ? (
                      <>
                        {payer} paid <strong>{bill}</strong>
                      </>
                    ) : winner === mine ? (
                      `${oppName} pays the bill.`
                    ) : (
                      'You pay the bill.'
                    )}
                  </motion.p>
                </AnimatePresence>
                {winner === mine && record.wins === 1 && <p>This is your first win against {oppName}.</p>}
                {winner && run?.count >= 2 && !(winner === mine && record.wins === 1) && (
                  <p>
                    {run.who === 'me'
                      ? `You've now won ${counted(run.count)} in a row against ${oppName}.`
                      : `${oppName} has now won ${counted(run.count)} in a row.`}
                  </p>
                )}
                <p className="verdict-record num">
                  Your record with {oppName}: {recordText(record)}
                </p>
              </section>
            )}

            <div className={`slots${live ? '' : ' tilted'}`}>
              {order.map((s) => (
                <Photo
                  key={s.key}
                  side={s}
                  person={people[s.id]}
                  mine={s === mine}
                  live={live}
                  uploading={uploading}
                  onUpload={(file) => upload(s, file)}
                  onOpen={() => setViewing({ start: s.key === 'photo_a' ? 0 : 1, judging: false })}
                  layoutId={s.url && s.url === thumbUrl ? `photo-${round.id}` : undefined}
                />
              ))}
            </div>

            {live && undoneBy && (
              <p className="note" role="status">
                {undoneBy} undid the last verdict, so this match is being judged again.
              </p>
            )}

            {live && ready && (
              <button className="link-btn center quiet" onClick={() => setConfirmTie(true)}>
                Call it a tie if the judge can't decide
              </button>
            )}

            {/* Either player can enter the bill, so the record never stays stuck. */}
            {winner && !paid && winner === mine && !billOpen && (
              <section className="card">
                <h2>The bill</h2>
                <p className="muted">Waiting for {oppName} to enter it.</p>
                <button className="btn small" onClick={() => setBillOpen(true)}>
                  Enter it yourself
                </button>
              </section>
            )}
            {winner && ((!paid && (winner === theirs || billOpen)) || (paid && billOpen)) && (
              <Bill
                key={round.bill_amount}
                round={round}
                intro={winner === theirs ? 'You lost, so you pay. Enter what it came to.' : `Enter what ${oppName} paid.`}
                onSaved={() => {
                  setBillOpen(false)
                  refresh()
                }}
              />
            )}
            {winner && paid && !billOpen && (
              <button className="link-btn center quiet" onClick={() => setBillOpen(true)}>
                Change the bill
              </button>
            )}

            {!live && (
              <button className="link-btn center quiet" onClick={() => setConfirmUndo(true)}>
                Undo verdict
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {incoming && (
        <div className="action-dock">
          <div className="dock-pair">
            <button className="btn" onClick={() => setConfirming(true)}>
              Decline
            </button>
            <motion.button
              className="btn primary"
              disabled={accepting}
              whileTap={{ scale: 0.97 }}
              onClick={async () => {
                setAccepting(true)
                await update({ result: 'pending' }, 'accept')
                setAccepting(false)
              }}
            >
              {accepting ? 'Accepting…' : 'Accept'}
            </motion.button>
          </div>
        </div>
      )}

      {(live || (iOweBill && !billInView)) && (
        <div className="action-dock">
          {live ? (
            <>
              <motion.button className="btn primary wide" disabled={!ready} onClick={judge} whileTap={{ scale: 0.97 }}>
                Show the judge
              </motion.button>
              <p className="muted center">{ready ? 'Hand your phone to the judge.' : 'Judging opens once both photos are in.'}</p>
            </>
          ) : (
            <motion.button
              className="btn primary wide"
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                document.getElementById('bill')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
                document.getElementById('bill-amount')?.focus({ preventScroll: true })
              }}
            >
              Enter the bill
            </motion.button>
          )}
        </div>
      )}

      <AnimatePresence>
        {viewing && (
          <Viewer
            round={round}
            people={people}
            me={me}
            start={viewing.start}
            onClose={() => setViewing(null)}
            onPick={viewing.judging ? (result) => update({ result, undone_by: null }, 'save the verdict', true) : null}
          />
        )}
      </AnimatePresence>

      <ConfirmSheet
        open={confirmTie}
        title="Call it a tie?"
        body="The match is void and doesn't count for either of you."
        cancel="Keep playing"
        confirm="Call it a tie"
        busyLabel="Saving…"
        tone="primary"
        onClose={() => setConfirmTie(false)}
        onConfirm={async () => {
          const saved = await update({ result: 'void', undone_by: null }, 'record the tie', true)
          if (saved !== 'ok' && saved !== 'decided')
            throw userError("Couldn't record the tie. Check your connection and try again.")
          setConfirmTie(false)
        }}
      />

      <ConfirmSheet
        open={confirmUndo}
        title="Undo the verdict?"
        body={`The match goes back to judging${paid ? `, and the bill (${bill}) is cleared` : ''}. ${oppName} will see that you undid it.`}
        cancel="Keep the verdict"
        confirm="Undo verdict"
        busyLabel="Undoing…"
        tone="primary"
        onClose={() => setConfirmUndo(false)}
        onConfirm={async () => {
          const cleared = { result: 'pending', bill_amount: null, bill_currency: null, bill_twd: null, undone_by: me }
          if ((await update(cleared, 'undo the verdict')) !== 'ok')
            throw userError("Couldn't undo the verdict. Check your connection and try again.")
          setConfirmUndo(false)
        }}
      />

      <ConfirmSheet
        open={handoff}
        title={`Hand the phone to ${oppName}`}
        body={`${oppName}, accept below to start the match. Someone else picks the better-looking photo, and the loser pays for both meals.`}
        cancel="Not now"
        confirm={`I'm ${oppName}, accept`}
        busyLabel="Starting…"
        tone="primary"
        onClose={() => setHandoff(false)}
        onConfirm={async () => {
          if ((await update({ result: 'pending' }, 'start the match')) !== 'ok')
            throw userError("Couldn't start the match. Check your connection and try again.")
          setHandoff(false)
        }}
      />

      <ConfirmSheet
        open={confirming}
        title={round.result === 'invited' ? (round.player_a === me ? 'Cancel this challenge?' : 'Decline this challenge?') : 'Delete this match?'}
        body={round.result === 'invited' ? 'It disappears for both of you.' : "It's removed for both of you, along with its photos and bill."}
        confirm={round.result === 'invited' ? (round.player_a === me ? 'Cancel challenge' : 'Decline') : 'Delete match'}
        busyLabel={round.result === 'invited' ? (round.player_a === me ? 'Cancelling…' : 'Declining…') : 'Deleting…'}
        onClose={() => setConfirming(false)}
        onConfirm={async () => {
          await deleteRound(id)
          await refresh()
          location.replace('#/')
        }}
      />
    </main>
  )
}
