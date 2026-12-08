import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  clampSidebarWidth,
  computeEffectiveSidebarWidth,
  readStoredSidebarWidth,
  SIDEBAR_MAX_WIDTH,
  SIDEBAR_MIN_WIDTH,
  SIDEBAR_WIDTH_STORAGE_KEY,
} from '../lib/sidebar-layout'

/**
 * Manages sidebar open/collapsed state, persisted drag width, and responsive viewport width capping.
 */
export function useSidebarLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [sidebarWidth, setSidebarWidth] = useState(readStoredSidebarWidth)
  const appWindowRef = useRef<HTMLDivElement>(null)
  const [windowWidth, setWindowWidth] = useState(0)

  useEffect(() => {
    try {
      window.localStorage.setItem(SIDEBAR_WIDTH_STORAGE_KEY, String(clampSidebarWidth(sidebarWidth)))
    } catch {
      // Ignore storage failures in restricted browsing contexts.
    }
  }, [sidebarWidth])

  useLayoutEffect(() => {
    const el = appWindowRef.current
    if (!el) return
    const measure = () => setWindowWidth(el.clientWidth)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const toggleSidebar = useCallback(() => {
    setSidebarOpen((value) => !value)
  }, [])

  return {
    sidebarOpen,
    setSidebarOpen,
    toggleSidebar,
    sidebarWidth,
    setSidebarWidth,
    appWindowRef,
    effectiveSidebarWidth: computeEffectiveSidebarWidth(sidebarWidth, windowWidth),
    sidebarMin: SIDEBAR_MIN_WIDTH,
    sidebarMax: SIDEBAR_MAX_WIDTH,
  }
}
