import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

export type SafeTimeoutApi = {
  set: (fn: () => void, delayMs: number) => number
  clear: (id?: number | null) => void
  clearAll: () => void
}

/**
 * Tracks active `window.setTimeout` IDs and cancels all pending timers on unmount.
 */
export function useSafeTimeout(): SafeTimeoutApi {
  const timersRef = useRef<Set<number>>(new Set())

  const set = useCallback((fn: () => void, delayMs: number): number => {
    const id = window.setTimeout(() => {
      timersRef.current.delete(id)
      fn()
    }, delayMs)
    timersRef.current.add(id)
    return id
  }, [])

  const clear = useCallback((id?: number | null): void => {
    if (id == null) return
    window.clearTimeout(id)
    timersRef.current.delete(id)
  }, [])

  const clearAll = useCallback((): void => {
    for (const id of timersRef.current) {
      window.clearTimeout(id)
    }
    timersRef.current.clear()
  }, [])

  useEffect(() => {
    return () => {
      clearAll()
    }
  }, [clearAll])

  return useMemo(() => ({ set, clear, clearAll }), [set, clear, clearAll])
}

/**
 * Manages a transient boolean flag backed by `useSafeTimeout`, resetting on re-trigger and clearing on unmount.
 */
export function useTransientFlag(durationMs: number): [boolean, () => void, () => void] {
  const [active, setActive] = useState(false)
  const timerIdRef = useRef<number | null>(null)
  const timeouts = useSafeTimeout()

  const clear = useCallback(() => {
    timeouts.clear(timerIdRef.current)
    timerIdRef.current = null
    setActive(false)
  }, [timeouts])

  const trigger = useCallback(() => {
    timeouts.clear(timerIdRef.current)
    setActive(true)
    timerIdRef.current = timeouts.set(() => {
      timerIdRef.current = null
      setActive(false)
    }, durationMs)
  }, [durationMs, timeouts])

  return [active, trigger, clear]
}
