import { useRef, useState, type CSSProperties } from 'react'
import { Check, ChevronRight, Zap } from 'lucide-react'
import { effortSteps, modelList, type ReasoningEffort } from './composer-config'

export function ComposerEffortPopover({
  currentModel,
  activeModelLabel,
  currentEffort,
  activeEffortLabel,
  onSelectModel,
  onSelectEffort,
  onClose,
}: {
  currentModel: string
  activeModelLabel: string
  currentEffort: ReasoningEffort
  activeEffortLabel: string
  onSelectModel: (modelId: string, label: string) => void
  onSelectEffort: (effort: ReasoningEffort, label: string) => void
  onClose: () => void
}) {
  const [modelListOpen, setModelListOpen] = useState(false)
  const sliderRef = useRef<HTMLDivElement>(null)
  const foundIndex = effortSteps.findIndex((step) => step.id === currentEffort)
  const effortIndex = foundIndex >= 0 ? foundIndex : effortSteps.length - 1

  const commitStep = (rawIndex: number) => {
    const nextIndex = Math.max(0, Math.min(effortSteps.length - 1, rawIndex))
    const step = effortSteps[nextIndex]
    if (step.id !== currentEffort) {
      onSelectEffort(step.id, step.label)
    }
  }

  const stepFromClientX = (clientX: number) => {
    const el = sliderRef.current
    if (!el) return effortIndex
    const rect = el.getBoundingClientRect()
    const usable = Math.max(1, rect.width - 32)
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left - 16) / usable))
    return Math.round(ratio * (effortSteps.length - 1))
  }

  if (modelListOpen) {
    return (
      <div
        className="composer-effort-popover composer-effort-popover--models"
        role="dialog"
        aria-label="选择模型与思考深度"
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.preventDefault()
            setModelListOpen(false)
          }
        }}
      >
        <div className="composer-model-picker__heading">选择模型</div>
        <div className="composer-model-picker__list" role="menu" aria-label="选择模型">
          {modelList.map((m) => {
            const selected = currentModel === m.id
            return (
              <button
                key={m.id}
                type="button"
                role="menuitemradio"
                aria-checked={selected}
                className={`composer-model-picker__item${selected ? ' is-selected' : ''}`}
                onClick={() => {
                  onSelectModel(m.id, m.label)
                  setModelListOpen(false)
                }}
              >
                <span className="composer-model-picker__name">{m.label}</span>
                {selected && <Check size={15} strokeWidth={1.65} className="composer-model-picker__check" aria-hidden="true" />}
              </button>
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <div className="composer-effort-popover" role="dialog" aria-label="选择模型与思考深度">
      <div className="composer-effort-popover__head">
        <span className="composer-effort-popover__icon" aria-hidden="true">
          <Zap size={17} strokeWidth={1.9} />
        </span>
        <div className="composer-effort-popover__title-col">
          <span className="composer-effort-popover__effort">{activeEffortLabel}</span>
          <button
            type="button"
            className="composer-effort-popover__model-btn"
            aria-expanded={modelListOpen}
            onClick={() => setModelListOpen(true)}
          >
            <span>{activeModelLabel}</span>
            <ChevronRight size={13} strokeWidth={1.9} aria-hidden="true" />
          </button>
        </div>
        <span className="composer-effort-popover__head-spacer" aria-hidden="true" />
      </div>

      <div
        ref={sliderRef}
        role="slider"
        tabIndex={0}
        className="composer-effort-slider"
        aria-label="思考深度"
        aria-valuemin={0}
        aria-valuemax={effortSteps.length - 1}
        aria-valuenow={effortIndex}
        aria-valuetext={activeEffortLabel}
        style={{ '--effort-ratio': effortIndex / (effortSteps.length - 1) } as CSSProperties}
        onPointerDown={(event) => {
          event.currentTarget.focus()
          event.currentTarget.setPointerCapture(event.pointerId)
          commitStep(stepFromClientX(event.clientX))
        }}
        onPointerMove={(event) => {
          if ((event.buttons & 1) !== 0 && event.currentTarget.hasPointerCapture(event.pointerId)) {
            commitStep(stepFromClientX(event.clientX))
          }
        }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
            event.preventDefault()
            commitStep(effortIndex + 1)
          } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
            event.preventDefault()
            commitStep(effortIndex - 1)
          } else if (event.key === 'Home') {
            event.preventDefault()
            commitStep(0)
          } else if (event.key === 'End') {
            event.preventDefault()
            commitStep(effortSteps.length - 1)
          } else if (event.key === 'Escape') {
            event.preventDefault()
            onClose()
          }
        }}
      >
        <div className="composer-effort-slider__ticks" aria-hidden="true">
          {effortSteps.map((step, idx) => (
            <span
              key={step.id}
              className={`composer-effort-slider__tick${idx <= effortIndex ? ' is-filled' : ''}`}
              style={{ left: `calc(16px + (100% - 32px) * ${idx / (effortSteps.length - 1)})` }}
            />
          ))}
        </div>
        <div className="composer-effort-slider__fill" />
        <span className="composer-effort-slider__thumb" />
      </div>
    </div>
  )
}
