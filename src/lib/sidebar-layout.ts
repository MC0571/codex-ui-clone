export const SIDEBAR_WIDTH_STORAGE_KEY = 'codex-ui-clone:sidebar-width'
export const SIDEBAR_MIN_WIDTH = 220
export const SIDEBAR_MAX_WIDTH = 640
export const SIDEBAR_DEFAULT_WIDTH = 300

/**
 * Clamps persisted desktop sidebar widths into `[SIDEBAR_MIN_WIDTH, SIDEBAR_MAX_WIDTH]`.
 */
export function clampSidebarWidth(width: number): number {
  return Math.max(SIDEBAR_MIN_WIDTH, Math.min(SIDEBAR_MAX_WIDTH, Math.round(width)))
}

/**
 * Computes responsive sidebar width while keeping narrow/ultra-narrow viewports balanced.
 */
export function computeEffectiveSidebarWidth(sidebarWidth: number, windowWidth: number): number {
  if (windowWidth > 0 && windowWidth < 1200) {
    return Math.min(
      sidebarWidth,
      Math.max(156, Math.min(Math.max(196, Math.floor(windowWidth * 0.23)), Math.max(156, windowWidth - 150))),
    )
  }
  return sidebarWidth
}

/**
 * Reads and validates the stored sidebar width from localStorage (falling back safely on errors).
 */
export function readStoredSidebarWidth(storage?: Pick<Storage, 'getItem'> | null): number {
  try {
    const store = storage === undefined ? window.localStorage : storage
    const raw = store?.getItem(SIDEBAR_WIDTH_STORAGE_KEY)
    if (!raw || !raw.trim()) return SIDEBAR_DEFAULT_WIDTH
    const parsed = Number(raw)
    if (!Number.isFinite(parsed) || parsed <= 0) return SIDEBAR_DEFAULT_WIDTH
    return clampSidebarWidth(parsed)
  } catch {
    return SIDEBAR_DEFAULT_WIDTH
  }
}
