import { useEffect, useEffectEvent, type RefObject } from 'react'

export type UseDismissibleOptions = {
  event?: 'mousedown' | 'pointerdown'
  escape?: boolean
}

/**
 * Dismisses an open overlay on outside pointer/mouse interaction or Escape key press.
 */
export function useDismissible(
  open: boolean,
  refs: Array<RefObject<HTMLElement | null>>,
  onDismiss: () => void,
  options?: UseDismissibleOptions,
): void {
  const eventType = options?.event ?? 'mousedown'
  const escapeEnabled = options?.escape !== false

  const handleOutside = useEffectEvent((event: MouseEvent | PointerEvent) => {
    const target = event.target
    if (!(target instanceof Node)) return
    if (refs.some((ref) => ref.current?.contains(target) ?? false)) return
    onDismiss()
  })

  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      onDismiss()
    }
  })

  useEffect(() => {
    if (!open) return

    const onOutside = (event: MouseEvent | PointerEvent) => handleOutside(event)
    document.addEventListener(eventType, onOutside)

    if (!escapeEnabled) {
      return () => {
        document.removeEventListener(eventType, onOutside)
      }
    }

    const onKeyDown = (event: KeyboardEvent) => handleKeyDown(event)
    document.addEventListener('keydown', onKeyDown)

    return () => {
      document.removeEventListener(eventType, onOutside)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open, eventType, escapeEnabled])
}
