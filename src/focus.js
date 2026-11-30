import { useEffect } from 'react'

const focusable = 'button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), [tabindex]:not([tabindex="-1"])'

// Keeps Tab inside an open dialog, and puts focus back where it was when the dialog closes.
export function useFocusTrap(ref, active) {
  useEffect(() => {
    if (!active) return
    const before = document.activeElement
    const onKey = (e) => {
      if (e.key !== 'Tab' || !ref.current) return
      const items = [...ref.current.querySelectorAll(focusable)]
      if (!items.length) return
      const [first, last] = [items[0], items.at(-1)]
      if (!ref.current.contains(document.activeElement)) {
        e.preventDefault()
        first.focus()
      } else if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      if (before?.isConnected) before.focus?.()
    }
  }, [ref, active])
}
