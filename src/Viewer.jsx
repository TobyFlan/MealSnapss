import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react'
import confetti from 'canvas-confetti'
import Avatar from './Avatar'
import Icon from './Icon'
import { useFocusTrap } from './focus'
import { useMealColor } from './color'

const SWIPE = 110 // px of vertical travel that counts as a pick or a dismiss
const slide = {
  enter: (dir) => ({ x: dir * 320, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir) => ({ x: dir * -320, opacity: 0 }),
}

function WinnerBurst({ winner, loser, photo, onDone }) {
  // The win screen takes its colour from the winning meal, like Material You does from a wallpaper.
  const palette = useMealColor(photo?.url)
  useEffect(() => {
    navigator.vibrate?.([20, 40, 30])
    const timer = setTimeout(
      () =>
        confetti({
          particleCount: 140,
          spread: 90,
          startVelocity: 42,
          origin: { y: 0.45 },
          colors: ['#4285f4', '#ea4335', '#fbbc04', '#34a853'],
          zIndex: 3000,
          disableForReducedMotion: true,
        }),
      420,
    )
    return () => clearTimeout(timer)
  }, [])

  return (
    <motion.div
      className="burst"
      style={palette && { background: palette.strong }}
      role="status"
      initial={{ clipPath: 'circle(0% at 50% 50%)' }}
      animate={{ clipPath: 'circle(150% at 50% 50%)' }}
      transition={{ duration: 0.7, ease: [0.2, 0, 0, 1] }}
    >
      <motion.div
        initial={{ scale: 0.3, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.35, type: 'spring', stiffness: 260, damping: 16 }}
      >
        <Avatar person={winner} size={128} />
      </motion.div>
      <motion.h2 initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.5 }}>
        {winner?.name ?? 'They'} win{winner?.name ? 's' : ''}
        <span lang="zh-Hant">{winner?.name ?? '這位'} 獲勝</span>
      </motion.h2>
      <motion.p initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.6 }}>
        {loser?.name ?? 'The other player'} pays the bill.
        <span lang="zh-Hant">{loser?.name ?? '另一位'} 買單</span>
      </motion.p>
      <motion.button
        className="btn light"
        onClick={onDone}
        initial={{ y: 16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.75 }}
        autoFocus
      >
        Done · 完成
      </motion.button>
    </motion.div>
  )
}

// Full-screen photos on black with no names, so the judge sees what looks like a camera roll.
// Swipe sideways to switch and down to close. With `onPick` (judging), swiping up or tapping
// "Pick this one" makes the photo on screen the winner; without it, the viewer only shows photos.
export default function Viewer({ round, people, me, start, onPick, onClose }) {
  const judging = !!onPick
  const photos = [
    { url: round.url_a, player: round.player_a, other: round.player_b, result: 'a_won' },
    { url: round.url_b, player: round.player_b, other: round.player_a, result: 'b_won' },
  ].filter((p) => p.url)
  const [[index, dir], setPage] = useState([Math.min(start, photos.length - 1), 0])
  // The judge has to look at every photo before a pick counts.
  const [seen, setSeen] = useState(() => new Set([Math.min(start, photos.length - 1)]))
  const seenAll = seen.size >= photos.length
  const [intro, setIntro] = useState(judging)
  const [leaving, setLeaving] = useState(false)
  const [winner, setWinner] = useState(null)
  const [saving, setSaving] = useState(false)
  const [saveFailed, setSaveFailed] = useState(false)
  const [gone, setGone] = useState(false)
  const [revealing, setRevealing] = useState(null)
  const reduceMotion = useReducedMotion()
  const owner = (p) => (p?.player === me ? 'Your meal' : `${people[p?.player]?.name ?? 'Player'}'s meal`)
  const root = useRef()
  useFocusTrap(root, true)
  const y = useMotionValue(0)
  const backdrop = useTransform(y, [0, 320], [1, 0.25])
  const pickHint = useTransform(y, [-SWIPE, -30], [1, 0])

  function turn(to) {
    if (to === index || to < 0 || to >= photos.length) return
    setPage([to, to > index ? 1 : -1])
    setSeen((s) => new Set(s).add(to))
  }
  // Closing while judging would show the players' names, so the judge is asked first.
  const close = () => (judging && !winner ? setLeaving(true) : onClose())

  // The win screen only plays once the pick is saved, so it is never taken back.
  async function pick() {
    if (saving) return
    setSaving(true)
    setSaveFailed(false)
    const photo = photos[index]
    // Restaurant Wi-Fi can hang a request, so a save that takes over 10 s counts as failed.
    const timeout = new Promise((resolve) => setTimeout(() => resolve('failed'), 10000))
    const result = await Promise.race([onPick(photo.result), timeout])
    setSaving(false)
    if (result === 'ok') {
      // A one-second reveal: both meals side by side, the loser falls back, then the win screen.
      if (reduceMotion || photos.length < 2) setWinner(photo)
      else {
        setRevealing(photo)
        setTimeout(() => setWinner(photo), 1100)
      }
    }
    // A verdict is already on record (a slow earlier save landed), so show the match instead of picking again.
    else if (result === 'decided') onClose()
    else if (result === 'gone') setGone(true)
    else setSaveFailed(true)
  }

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [])

  useEffect(() => {
    const onKey = (e) => {
      if (winner || leaving || saving || gone) return
      if (intro && e.key !== 'Escape') return
      if (e.key === 'Escape') {
        if (intro) setIntro(false)
        else if (saveFailed) setSaveFailed(false)
        else close()
      }
      if (e.key === 'ArrowRight') turn(index + 1)
      if (e.key === 'ArrowLeft') turn(index - 1)
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  })

  function onDragEnd(_, { offset, velocity }) {
    if (saving) return
    setIntro(false)
    if (Math.abs(offset.y) > Math.abs(offset.x)) {
      // A pick needs real travel, so the "Let go to pick" preview always shows first.
      if (judging && seenAll && offset.y < -SWIPE) pick()
      else if (offset.y > SWIPE || velocity.y > 700) close()
    } else if (offset.x < -60 || velocity.x < -500) turn(index + 1)
    else if (offset.x > 60 || velocity.x > 500) turn(index - 1)
  }

  return createPortal(
    <motion.div
      ref={root}
      className="viewer"
      role="dialog"
      aria-modal="true"
      aria-label={judging ? 'Judge the photos' : 'Photos'}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div className="viewer-bg" style={{ opacity: backdrop }} />
      <AnimatePresence initial={false} custom={dir}>
        {!winner && !revealing && (
          <motion.div
            key={index}
            className="viewer-frame"
            custom={dir}
            variants={slide}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: 'spring', stiffness: 380, damping: 38 }}
            drag
            dragDirectionLock
            dragSnapToOrigin
            dragElastic={0.7}
            style={{ y }}
            onDragEnd={onDragEnd}
          >
            <motion.img
              src={photos[index]?.url}
              alt={
                judging
                  ? `Photo ${index + 1} of ${photos.length}`
                  : `${owner(photos[index])}, photo ${index + 1} of ${photos.length}`
              }
              draggable={false}
              initial={{ scale: 0.92 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.3, ease: [0.2, 0, 0, 1] }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {revealing && !winner && (
          <motion.div className="reveal" aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {photos.map((p) => (
              <motion.img
                key={p.result}
                className="reveal-photo"
                src={p.url}
                alt=""
                animate={
                  // By side, not object: a refresh after the save rebuilds `photos`.
                  p.result === revealing.result
                    ? { scale: 1.06, transition: { delay: 0.35, type: 'spring', stiffness: 260, damping: 18 } }
                    : { scale: 0.86, opacity: 0.45, filter: 'grayscale(1)', transition: { delay: 0.35, duration: 0.5 } }
                }
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {!winner && !revealing && (
        <>
          {(!judging || seenAll) && index > 0 && (
            <button className="viewer-edge prev" onClick={() => turn(index - 1)} aria-label="Previous photo">
              <Icon name="back" />
            </button>
          )}
          {(!judging || seenAll) && index < photos.length - 1 && (
            <button className="viewer-edge next" onClick={() => turn(index + 1)} aria-label="Next photo">
              <Icon name="chevron" />
            </button>
          )}
          {judging && seenAll && (
            <motion.p className="viewer-pick" style={{ opacity: pickHint }} aria-hidden="true">
              Let go to pick this one · 放開即選擇
            </motion.p>
          )}
          <div className="viewer-foot">
            {!judging && <p className="viewer-owner">{owner(photos[index])}</p>}
            {photos.length > 1 && (
              <p className="viewer-count num" aria-live="polite">
                {index + 1} / {photos.length}
              </p>
            )}
            {judging && !seenAll ? (
              <motion.button className="btn light" onClick={() => turn(index === 0 ? 1 : 0)} whileTap={{ scale: 0.95 }}>
                Next photo · 下一張
                <Icon name="chevron" />
              </motion.button>
            ) : judging && saving ? (
              <p className="viewer-saving" role="status">
                <span className="spinner small" aria-hidden="true" />
                Saving… · 儲存中
              </p>
            ) : judging ? (
              <motion.button className="btn light" onClick={pick} whileTap={{ scale: 0.95 }}>
                <Icon name="check" />
                Pick this one · 選這張
              </motion.button>
            ) : (
              <p className="viewer-help">Swipe down to close</p>
            )}
          </div>
          {!saving && (
            <button className="viewer-close icon-btn" onClick={close} aria-label="Close">
              <Icon name="close" />
            </button>
          )}
        </>
      )}

      <AnimatePresence>
        {intro && (
          <motion.div
            className="judge-card"
            role="dialog"
            aria-label="You're the judge"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ type: 'spring', stiffness: 380, damping: 34 }}
          >
            <h2>
              You're the judge
              <span lang="zh-Hant">你是評審</span>
            </h2>
            <p>
              Look at both meals, then pick the one that looks better.
              <span lang="zh-Hant">先看完兩道餐點，再選出看起來比較好看的那一道。</span>
            </p>
            <button className="btn primary wide" onClick={() => setIntro(false)} autoFocus>
              Start · 開始
            </button>
          </motion.div>
        )}
        {gone && (
          <motion.div
            className="judge-card"
            role="alertdialog"
            aria-label="This match no longer exists"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h2>
              This match no longer exists
              <span lang="zh-Hant">此比賽已不存在</span>
            </h2>
            <p>
              One of the players deleted it, so the pick wasn't saved.
              <span lang="zh-Hant">其中一位玩家已刪除此比賽，因此未儲存選擇。</span>
            </p>
            <button className="btn primary wide" onClick={onClose} autoFocus>
              Close · 關閉
            </button>
          </motion.div>
        )}
        {saveFailed && (
          <motion.div
            className="judge-card"
            role="alertdialog"
            aria-label="Couldn't save the pick"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
          >
            <h2>
              Couldn't save the pick
              <span lang="zh-Hant">未能儲存</span>
            </h2>
            <p>
              Check the connection, then try again. The photo on screen is still your choice.
              <span lang="zh-Hant">請檢查網路後再試一次。螢幕上的照片仍是你的選擇。</span>
            </p>
            <div className="sheet-actions">
              <button className="btn" onClick={() => setSaveFailed(false)}>
                Back · 返回
              </button>
              <button className="btn primary" onClick={pick} autoFocus>
                Try again · 再試一次
              </button>
            </div>
          </motion.div>
        )}
        {leaving && (
          <motion.div
            className="judge-card"
            role="alertdialog"
            aria-label="Stop judging?"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
          >
            <h2>
              Stop judging?
              <span lang="zh-Hant">停止評選？</span>
            </h2>
            <p>
              Closing shows whose photo is whose.
              <span lang="zh-Hant">關閉後會顯示每張照片是誰的。</span>
            </p>
            <div className="sheet-actions">
              <button className="btn" onClick={onClose}>
                Close · 關閉
              </button>
              <button className="btn primary" onClick={() => setLeaving(false)} autoFocus>
                Keep judging · 繼續
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {winner && <WinnerBurst winner={people[winner.player]} loser={people[winner.other]} photo={winner} onDone={onClose} />}
      </AnimatePresence>
    </motion.div>,
    document.body,
  )
}
