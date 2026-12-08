import { useLayoutEffect, useState, type RefObject } from 'react'

export type UseAnchoredPortalOptions = {
  width: number
  align?: 'start' | 'end'
  gap?: number
  margin?: number
  minWidth?: boolean
}

export type AnchoredPortalPosition = {
  top: number
  left: number
  width: number
}

/**
 * Computes viewport-clamped fixed coordinates below an anchor element while `open` is true.
 */
export function useAnchoredPortal(
  open: boolean,
  anchorRef: RefObject<HTMLElement | null>,
  options: UseAnchoredPortalOptions,
): AnchoredPortalPosition | null {
  const [position, setPosition] = useState<AnchoredPortalPosition | null>(null)
  const {
    width: optionWidth,
    align = 'start',
    gap = 6,
    margin = 12,
    minWidth = false,
  } = options

  useLayoutEffect(() => {
    if (!open) {
      setPosition(null)
      return
    }

    const updatePosition = () => {
      const rect = anchorRef.current?.getBoundingClientRect()
      if (!rect) {
        setPosition(null)
        return
      }

      const width = minWidth ? Math.max(optionWidth, Math.round(rect.width)) : optionWidth
      const rawLeft = align === 'end' ? rect.right - width : rect.left
      const maxLeft = Math.max(margin, window.innerWidth - width - margin)
      const next: AnchoredPortalPosition = {
        top: rect.bottom + gap,
        left: Math.min(Math.max(margin, rawLeft), maxLeft),
        width,
      }

      setPosition((prev) =>
        prev && prev.top === next.top && prev.left === next.left && prev.width === next.width
          ? prev
          : next,
      )
    }

    updatePosition()
    window.addEventListener('resize', updatePosition)
    window.addEventListener('scroll', updatePosition, true)
    return () => {
      window.removeEventListener('resize', updatePosition)
      window.removeEventListener('scroll', updatePosition, true)
    }
  }, [open, anchorRef, optionWidth, align, gap, margin, minWidth])

  return open ? position : null
}
