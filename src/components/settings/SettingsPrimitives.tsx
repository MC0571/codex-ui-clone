import type { ReactNode } from 'react'
import { Pencil } from 'lucide-react'
import type { Preferences } from '../../lib/preferences'
import { CodexSelect, CodexSwitch } from '../CodexControls'

export type PreferenceChangeHandler = <K extends keyof Preferences>(key: K, value: Preferences[K]) => void

export interface SelectOption {
  id: string
  label: string
  description?: string
  icon?: ReactNode
}

/**
 * Wraps a titled group of related settings controls.
 */
export function SettingsSection({
  title,
  className,
  children,
}: {
  title: string
  className?: string
  children: ReactNode
}) {
  return (
    <section className={`settings-section${className ? ` ${className}` : ''}`}>
      <h2>{title}</h2>
      <div className="settings-section__body">{children}</div>
    </section>
  )
}

/**
 * Displays a labelled settings row with a read-only value and optional edit button.
 */
export function InfoRow({
  label,
  description,
  value,
  editable,
  compact,
  rowClassName,
  onEdit,
}: {
  label: string
  description: ReactNode
  value: string
  editable?: boolean
  compact?: boolean
  rowClassName?: string
  onEdit?: () => void
}) {
  return (
    <div className={`info-row${compact ? ' info-row--compact' : ''}${rowClassName ? ` ${rowClassName}` : ''}`}>
      <div className="info-row__copy">
        {label && <strong>{label}</strong>}
        {description ? <p>{description}</p> : null}
      </div>
      <div className="info-row__value">
        <span>{value}</span>
        {editable && (
          <button type="button" className="edit-button" aria-label={`编辑${label || '内容'}`} onClick={onEdit}>
            <Pencil size={14} strokeWidth={1.7} />
          </button>
        )}
      </div>
    </div>
  )
}

/**
 * Displays a settings row with a right-aligned custom select control.
 */
export function SelectRow({
  label,
  description,
  value,
  options,
  onChange,
  rowClassName,
  triggerClassName,
}: {
  label: string
  description?: ReactNode
  value: string
  options: SelectOption[]
  onChange: (value: string) => void
  rowClassName?: string
  triggerClassName?: string
}) {
  return (
    <div className={`info-row${rowClassName ? ` ${rowClassName}` : ''}`}>
      <div className="info-row__copy">
        <strong>{label}</strong>
        {description ? <p>{description}</p> : null}
      </div>
      <CodexSelect
        ariaLabel={label}
        align="end"
        value={value}
        onChange={onChange}
        className={triggerClassName}
        options={options.map((option) => ({
          value: option.id,
          label: option.label,
          description: option.description,
          icon: option.icon,
        }))}
      />
    </div>
  )
}

/**
 * Displays a settings row with an accessible boolean toggle switch.
 */
export function SwitchRow({
  label,
  description,
  checked,
  onChange,
  rowClassName,
}: {
  label: string
  description: ReactNode
  checked: boolean
  onChange: (checked: boolean) => void
  rowClassName?: string
}) {
  return (
    <div className={`info-row${rowClassName ? ` ${rowClassName}` : ''}`}>
      <div className="info-row__copy">
        <strong>{label}</strong>
        {description ? <p>{description}</p> : null}
      </div>
      <CodexSwitch
        checked={checked}
        ariaLabel={label}
        className={checked ? 'is-on' : undefined}
        onChange={onChange}
      />
    </div>
  )
}

/**
 * Displays a settings row with a trailing action button.
 */
export function ActionRow({
  label,
  description,
  actionLabel,
  onAction,
  buttonClassName = 'settings-secondary-button',
  rowClassName,
  disabled,
}: {
  label: string
  description: ReactNode
  actionLabel: ReactNode
  onAction: () => void
  buttonClassName?: string
  rowClassName?: string
  disabled?: boolean
}) {
  return (
    <div className={`info-row${rowClassName ? ` ${rowClassName}` : ''}`}>
      <div className="info-row__copy">
        <strong>{label}</strong>
        {description ? <p>{description}</p> : null}
      </div>
      <button type="button" className={buttonClassName} disabled={disabled} onClick={onAction}>
        {actionLabel}
      </button>
    </div>
  )
}

/**
 * Displays a settings row with a trailing plain-text value span.
 */
export function ValueRow({
  label,
  description,
  value,
  rowClassName,
}: {
  label: string
  description: ReactNode
  value: ReactNode
  rowClassName?: string
}) {
  return (
    <div className={`info-row${rowClassName ? ` ${rowClassName}` : ''}`}>
      <div className="info-row__copy">
        <strong>{label}</strong>
        {description ? <p>{description}</p> : null}
      </div>
      <span>{value}</span>
    </div>
  )
}
