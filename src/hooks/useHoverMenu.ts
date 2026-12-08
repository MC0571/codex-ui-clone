import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Coordinates hover-to-open and click-to-pin popover behavior with grace timing.
 */
export function useHoverMenu(options?: { closeDelayMs?: number; clickGraceMs?: number }) {
  const closeDelayMs = options?.closeDelayMs ?? 160
  const clickGraceMs = options?.clickGraceMs ?? 400

  const [open, setOpen] = useState(false)
  const closeTimerRef = useRef<number | null>(null)
  const openedByHoverAtRef = useRef(0)
  const pinnedByClickRef = useRef(false)

  const clearTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
  }, [])

  useEffect(() => clearTimer, [clearTimer])

  const onMouseEnter = useCallback(() => {
    clearTimer()
    setOpen((current) => {
      if (!current) {
        openedByHoverAtRef.current = Date.now()
        pinnedByClickRef.current = false
        return true
      }
      return current
    })
  }, [clearTimer])

  const onMouseLeave = useCallback(() => {
    if (pinnedByClickRef.current) return
    clearTimer()
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null
      setOpen(false)
    }, closeDelayMs)
  }, [clearTimer, closeDelayMs])

  const onToggle = useCallback(() => {
    clearTimer()
    setOpen((current) => {
      if (current && !pinnedByClickRef.current && Date.now() - openedByHoverAtRef.current < clickGraceMs) {
        pinnedByClickRef.current = true
        return true
      }
      const next = !current
      pinnedByClickRef.current = next
      return next
    })
  }, [clearTimer, clickGraceMs])

  const close = useCallback(() => {
    clearTimer()
    pinnedByClickRef.current = false
    setOpen(false)
  }, [clearTimer])

  return {
    open,
    setOpen,
    onMouseEnter,
    onMouseLeave,
    onToggle,
    close,
  }
}
