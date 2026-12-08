import { useRef } from 'react'

interface WorkspaceSplitHandleProps {
  width: number
  min: number
  max: number
  onResize: (width: number) => void
  side?: 'left' | 'right'
  targetId?: string
  label?: string
}

export function WorkspaceSplitHandle({ width, min, max, onResize, side = 'right', targetId = 'file-workspace', label = '调整文件工作区宽度' }: WorkspaceSplitHandleProps) {
  const isLeft = side === 'left'
  const drag = useRef<{ pointerId: number; startX: number; startWidth: number } | null>(null)

  return (
    <div
      className={`workspace-split-handle${isLeft ? ' workspace-split-handle--left' : ''}`}
      role="separator"
      aria-orientation="vertical"
      aria-label={label}
      aria-controls={targetId}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={width}
      aria-valuetext={`${width} 像素`}
      tabIndex={0}
      onPointerDown={(event) => {
        if (!event.isPrimary || event.button !== 0) return
        event.preventDefault()
        const handle = event.currentTarget
        handle.focus({ preventScroll: true })
        handle.setPointerCapture(event.pointerId)
        drag.current = { pointerId: event.pointerId, startX: event.clientX, startWidth: width }
      }}
      onPointerMove={(event) => {
        const active = drag.current
        if (active?.pointerId === event.pointerId) onResize(active.startWidth + (isLeft ? event.clientX - active.startX : active.startX - event.clientX))
      }}
      onLostPointerCapture={(event) => {
        if (drag.current?.pointerId === event.pointerId) drag.current = null
      }}
      onKeyDown={(event) => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.nativeEvent.isComposing) return
        let newWidth: number
        switch (event.key) {
          case 'ArrowLeft': newWidth = width + (isLeft ? -24 : 24); break
          case 'ArrowRight': newWidth = width + (isLeft ? 24 : -24); break
          case 'Home': newWidth = min; break
          case 'End': newWidth = max; break
          default: return
        }
        event.preventDefault()
        onResize(newWidth)
      }}
    />
  )
}
