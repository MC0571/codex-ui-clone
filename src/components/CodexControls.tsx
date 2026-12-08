import { Check, ChevronDown } from 'lucide-react'
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useDismissible } from '../hooks/useDismissible'

export interface CodexSelectOption<T extends string = string> {
  value: T
  label: string
  description?: string
  icon?: ReactNode
  disabled?: boolean
}

interface CodexSelectProps<T extends string> {
  value: T
  options: readonly CodexSelectOption<T>[]
  onChange: (value: T) => void
  ariaLabel?: string
  id?: string
  variant?: 'default' | 'compact' | 'ghost'
  align?: 'start' | 'end'
  className?: string
  placeholder?: string
  disabled?: boolean
}

export function CodexSelect<T extends string>({
  value,
  options,
  onChange,
  ariaLabel,
  id,
  variant = 'default',
  align = 'start',
  className,
  placeholder = '请选择',
  disabled = false,
}: CodexSelectProps<T>) {
  const [open, setOpen] = useState(false)
  const [coords, setCoords] = useState<{ top: number; left: number; minWidth: number; placement: 'bottom' | 'top' } | null>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const listboxId = useId()
  const activeOption = options.find((item) => item.value === value)

  useLayoutEffect(() => {
    if (!open || !triggerRef.current) return
    const updatePosition = () => {
      const rect = triggerRef.current?.getBoundingClientRect()
      if (!rect) return
      const estimatedHeight = Math.min(options.length * 42 + 12, 300)
      const spaceBelow = window.innerHeight - rect.bottom - 12
      const placement: 'bottom' | 'top' = spaceBelow < estimatedHeight && rect.top > estimatedHeight ? 'top' : 'bottom'
      const top = placement === 'bottom' ? rect.bottom + 6 : Math.max(12, rect.top - estimatedHeight - 6)
      const minWidth = Math.max(rect.width, 168)
      const maxLeft = Math.max(12, window.innerWidth - minWidth - 12)
      const rawLeft = align === 'end' ? rect.right - minWidth : rect.left
      setCoords({
        top,
        left: Math.min(Math.max(12, rawLeft), maxLeft),
        minWidth,
        placement,
      })
    }
    updatePosition()
    window.addEventListener('resize', updatePosition)
    window.addEventListener('scroll', updatePosition, true)
    return () => {
      window.removeEventListener('resize', updatePosition)
      window.removeEventListener('scroll', updatePosition, true)
    }
  }, [open, align, options.length])

  useDismissible(open, [triggerRef, menuRef], () => setOpen(false))

  useEffect(() => {
    if (!open) return
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        triggerRef.current?.focus()
        return
      }
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        const enabled = options.filter((o) => !o.disabled)
        if (!enabled.length) return
        event.preventDefault()
        const idx = enabled.findIndex((o) => o.value === value)
        const nextIdx = event.key === 'ArrowDown'
          ? (idx + 1) % enabled.length
          : (idx - 1 + enabled.length) % enabled.length
        onChange(enabled[nextIdx].value)
      }
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [open, options, value, onChange])

  return (
    <>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        disabled={disabled}
        className={`codex-select-trigger codex-select-trigger--${variant}${className ? ` ${className}` : ''}`}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        onClick={() => setOpen((current) => !current)}
      >
        {activeOption?.icon && <span className="codex-select-trigger__icon">{activeOption.icon}</span>}
        <span className="codex-select-trigger__label">{activeOption?.label ?? placeholder}</span>
        <ChevronDown size={13} strokeWidth={1.8} className={`codex-select-trigger__chevron${open ? ' is-open' : ''}`} />
      </button>
      {open && coords && createPortal(
        <div
          ref={menuRef}
          id={listboxId}
          role="listbox"
          aria-label={ariaLabel}
          className={`codex-select-popover codex-select-popover--${coords.placement}`}
          style={{
            position: 'fixed',
            top: coords.top,
            left: coords.left,
            minWidth: coords.minWidth,
          }}
        >
          {options.map((option) => {
            const selected = option.value === value
            return (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={selected}
                disabled={option.disabled}
                className={`codex-select-option${selected ? ' is-selected' : ''}`}
                onClick={() => {
                  onChange(option.value)
                  setOpen(false)
                  triggerRef.current?.focus()
                }}
              >
                {option.icon && <span className="codex-select-option__icon">{option.icon}</span>}
                <span className="codex-select-option__copy">
                  <span className="codex-select-option__label">{option.label}</span>
                  {option.description && <small className="codex-select-option__desc">{option.description}</small>}
                </span>
                <span className="codex-select-option__check" aria-hidden="true">
                  {selected && <Check size={14} strokeWidth={2} />}
                </span>
              </button>
            )
          })}
        </div>,
        document.body,
      )}
    </>
  )
}

interface CodexCheckboxProps {
  checked: boolean
  onChange: (checked: boolean) => void
  label?: ReactNode
  ariaLabel?: string
  disabled?: boolean
  className?: string
}

export function CodexCheckbox({
  checked,
  onChange,
  label,
  ariaLabel,
  disabled = false,
  className,
}: CodexCheckboxProps) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={ariaLabel ?? (typeof label === 'string' ? label : undefined)}
      disabled={disabled}
      className={`codex-checkbox${checked ? ' is-checked' : ''}${className ? ` ${className}` : ''}`}
      onClick={() => onChange(!checked)}
    >
      <span className="codex-checkbox__box" aria-hidden="true">
        {checked && <Check size={11} strokeWidth={2.5} />}
      </span>
      {label !== undefined && <span className="codex-checkbox__label">{label}</span>}
    </button>
  )
}

interface CodexSwitchProps {
  checked: boolean
  onChange: (checked: boolean) => void
  ariaLabel: string
  disabled?: boolean
  className?: string
}

export function CodexSwitch({
  checked,
  onChange,
  ariaLabel,
  disabled = false,
  className,
}: CodexSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      className={`switch${checked ? ' is-checked' : ''}${className ? ` ${className}` : ''}`}
      onClick={() => onChange(!checked)}
    >
      <span />
    </button>
  )
}

export interface CodexSegmentedOption<T extends string = string> {
  value: T
  label: ReactNode
  icon?: ReactNode
  count?: number
  disabled?: boolean
}

interface CodexSegmentedProps<T extends string> {
  value: T
  options: readonly CodexSegmentedOption<T>[]
  onChange: (value: T) => void
  ariaLabel: string
  size?: 'sm' | 'md'
  className?: string
}

export function CodexSegmented<T extends string>({
  value,
  options,
  onChange,
  ariaLabel,
  size = 'md',
  className,
}: CodexSegmentedProps<T>) {
  return (
    <div
      className={`codex-segmented codex-segmented--${size}${className ? ` ${className}` : ''}`}
      role="radiogroup"
      aria-label={ariaLabel}
    >
      {options.map((option) => {
        const selected = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={option.disabled}
            className={`codex-segmented__item${selected ? ' is-selected' : ''}`}
            onClick={() => onChange(option.value)}
          >
            {option.icon}
            <span>{option.label}</span>
            {option.count !== undefined && <small className="codex-segmented__count">{option.count}</small>}
          </button>
        )
      })}
    </div>
  )
}

interface CodexProgressProps {
  value: number
  max: number
  ariaLabel: string
  className?: string
}

export function CodexProgress({ value, max, ariaLabel, className }: CodexProgressProps) {
  const safeMax = max > 0 ? max : 100
  const percent = Math.max(0, Math.min(100, (value / safeMax) * 100))
  return (
    <div
      className={`codex-progress${className ? ` ${className}` : ''}`}
      role="meter"
      aria-label={ariaLabel}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={Math.max(0, Math.min(safeMax, value))}
    >
      <span className="codex-progress__fill" style={{ width: `${percent}%` }} />
    </div>
  )
}
