import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { friendly } from './lib'
import { useFocusTrap } from './focus'

// A bottom sheet asking to confirm an action. `tone` is "danger" for deleting, "primary" otherwise.
export default function ConfirmSheet({
  open,
  title,
  body,
  confirm,
  cancel = 'Keep it',
  busyLabel = 'Deleting…',
  tone = 'danger',
  onConfirm,
  onClose,
}) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState()
  const sheet = useRef()
  useFocusTrap(sheet, open)

  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && !busy && onClose()
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [open, onClose, busy])

  async function run() {
    setBusy(true)
    setError()
    try {
      await onConfirm()
    } catch (e) {
      setError(friendly(e, 'finish that'))
    }
    setBusy(false)
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="scrim"
            onClick={() => !busy && onClose()}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <motion.div
            ref={sheet}
            className="sheet"
            role="dialog"
            aria-modal="true"
            aria-labelledby="sheet-title"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 360 }}
          >
            <h2 id="sheet-title">{title}</h2>
            <p className="muted">{body}</p>
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
            <div className="sheet-actions">
              <button className="btn" onClick={onClose} disabled={busy} autoFocus>
                {cancel}
              </button>
              <button className={`btn ${tone}`} disabled={busy} onClick={run}>
                {busy ? busyLabel : confirm}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
