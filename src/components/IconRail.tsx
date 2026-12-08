import { memo, useId } from 'react'
import type { RailSection } from '../lib/data'
import { profileInitial } from '../lib/demo-account'
import { CodeReviewBranchIcon, ScallopedHeartIcon, SitesGridIcon } from './icons/NavIcons'

interface IconRailProps {
  active: RailSection
  moreOpen?: boolean
  onSelect: (id: RailSection) => void
  onMoreClick: () => void
  onMoreMouseEnter?: () => void
  onMoreMouseLeave?: () => void
  profileName: string
  usagePercent?: number
  activePanel: 'profile' | 'usage' | null
  onPanelToggle: (panel: 'profile' | 'usage') => void
}

const topItems: { id: RailSection; label: string; dividerAfter?: boolean }[] = [
  { id: 'home', label: '主页' },
  { id: 'chats', label: '资料空间' },
  { id: 'tasks', label: '定时任务' },
  { id: 'people', label: '插件与技能' },
  { id: 'more', label: '更多', dividerAfter: true },
  { id: 'connectors', label: '代码审查' },
  { id: 'apps', label: '站点与预览' },
  { id: 'safety', label: '健康' },
]

function CardsIcon() {
  const maskId = useId()
  return (
    <svg width="22" height="22" viewBox="1.8 1.8 16.4 16.4" fill="none" aria-hidden="true">
      <defs>
        <mask id={maskId}>
          <rect width="20" height="20" fill="white" />
          <rect
            x="4.2"
            y="4.4"
            width="8.4"
            height="11.2"
            rx="2.3"
            transform="rotate(-10 8.4 10)"
            fill="black"
            stroke="black"
            strokeWidth="1.65"
          />
        </mask>
      </defs>
      <rect
        x="7.3"
        y="4.4"
        width="8.2"
        height="11.2"
        rx="2.2"
        transform="rotate(14 11.4 10)"
        stroke="currentColor"
        strokeWidth="1.35"
        mask={`url(#${maskId})`}
      />
      <rect
        x="4.2"
        y="4.4"
        width="8.4"
        height="11.2"
        rx="2.2"
        transform="rotate(-10 8.4 10)"
        stroke="currentColor"
        strokeWidth="1.35"
      />
    </svg>
  )
}

function UsageQuotaIcon({ percent }: { percent: number }) {
  const clamped = Math.max(0, Math.min(100, percent))
  const radius = 12.7
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference * (1 - clamped / 100)
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <circle
        cx="14"
        cy="14"
        r={radius}
        stroke="currentColor"
        strokeOpacity="0.18"
        strokeWidth="1.6"
      />
      <circle
        cx="14"
        cy="14"
        r={radius}
        stroke="currentColor"
        strokeOpacity="0.72"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={strokeDashoffset}
        transform="rotate(-90 14 14)"
      />
      <rect
        x="10.4"
        y="10.4"
        width="7.2"
        height="7.2"
        rx="1.1"
        transform="rotate(45 14 14)"
        fill="currentColor"
        fillOpacity="0.24"
      />
    </svg>
  )
}

function renderIcon(id: RailSection, selected: boolean) {
  switch (id) {
    case 'home':
      return selected ? (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M4.2 10.6C4.2 9.85 4.55 9.2 5.15 8.7L10.75 4.1C11.48 3.5 12.52 3.5 13.25 4.1L18.85 8.7C19.45 9.2 19.8 9.85 19.8 10.6V17.2C19.8 18.64 18.64 19.8 17.2 19.8H6.8C5.36 19.8 4.2 18.64 4.2 17.2V10.6ZM10 19.8V14.6C10 13.44 10.9 12.55 12 12.55C13.1 12.55 14 13.44 14 14.6V19.8H10Z"
            fill="currentColor"
          />
          <circle cx="18.6" cy="5.4" r="3.2" fill="#007af9" stroke="var(--shell-bg)" strokeWidth="1.5" />
        </svg>
      ) : (
        <svg width="22" height="22" viewBox="1.8 1.8 16.4 16.4" fill="none" aria-hidden="true">
          <path
            d="M3.75 9.2C3.75 8.65 4 8.2 4.45 7.82L9.05 3.95C9.6 3.48 10.4 3.48 10.95 3.95L15.55 7.82C16 8.2 16.25 8.65 16.25 9.2V14.65C16.25 15.75 15.35 16.65 14.25 16.65H5.75C4.65 16.65 3.75 15.75 3.75 14.65V9.2Z"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path
            d="M8.25 16.5V12.5C8.25 11.53 9.03 10.75 10 10.75C10.97 10.75 11.75 11.53 11.75 12.5V16.5"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
        </svg>
      )
    case 'chats':
      return <CardsIcon />
    case 'tasks':
      return (
        <svg width="22" height="22" viewBox="1.8 1.8 16.4 16.4" fill="none" aria-hidden="true">
          <rect x="3.5" y="4.5" width="13" height="12" rx="2.6" stroke="currentColor" strokeWidth="1.35" />
          <path d="M7.2 2.9V5.1M12.8 2.9V5.1" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
          <path
            d="M7.2 10.9L9.1 12.7L12.9 8.7"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )
    case 'people':
      return (
        <svg width="22" height="22" viewBox="1.8 1.8 16.4 16.4" fill="none" aria-hidden="true">
          <path
            d="M15.85 12.4A6.35 6.35 0 1 1 15.4 6.5"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
          <g transform="rotate(-45 10 10)">
            <path
              d="M7.2 8.2H10.2A1.8 1.8 0 0 1 10.2 11.8H7.2V8.2Z"
              stroke="currentColor"
              strokeWidth="1.28"
              strokeLinejoin="round"
            />
            <path
              d="M11.6 9.1H13.6M11.6 10.9H13.6M7.2 10H5.5"
              stroke="currentColor"
              strokeWidth="1.28"
              strokeLinecap="round"
            />
          </g>
        </svg>
      )
    case 'more':
      return (
        <svg width="22" height="22" viewBox="1.8 1.8 16.4 16.4" fill="none" aria-hidden="true">
          <circle cx="5" cy="10" r="1.35" fill="currentColor" />
          <circle cx="10" cy="10" r="1.35" fill="currentColor" />
          <circle cx="15" cy="10" r="1.35" fill="currentColor" />
        </svg>
      )
    case 'connectors':
      return <CodeReviewBranchIcon size={22} />
    case 'apps':
      return <SitesGridIcon size={22} />
    case 'safety':
      return <ScallopedHeartIcon size={22} />
    default:
      return null
  }
}

export const IconRail = memo(function IconRail({
  active,
  moreOpen,
  onSelect,
  onMoreClick,
  onMoreMouseEnter,
  onMoreMouseLeave,
  profileName,
  usagePercent = 81,
  activePanel,
  onPanelToggle,
}: IconRailProps) {
  const initial = profileInitial(profileName)

  return (
    <aside className="icon-rail" aria-label="主导航栏">
      <div className="icon-rail__top">
        {topItems.map((item) => {
          const isMore = item.id === 'more'
          const selected = isMore ? Boolean(moreOpen) : active === item.id && !moreOpen
          return (
            <div key={item.id} className="rail-button-wrap">
              <button
                type="button"
                className={`rail-button${item.id === 'home' ? ' rail-button--home' : ''}${selected ? ' is-active' : ''}`}
                aria-label={item.label}
                aria-current={selected && !isMore ? 'page' : undefined}
                aria-expanded={isMore ? moreOpen : undefined}
                data-tooltip={isMore ? undefined : item.label}
                onMouseEnter={isMore ? onMoreMouseEnter : undefined}
                onMouseLeave={isMore ? onMoreMouseLeave : undefined}
                onClick={() => (isMore ? onMoreClick() : onSelect(item.id))}
              >
                {renderIcon(item.id, selected)}
              </button>
              {item.dividerAfter && <div className="rail-divider" role="separator" />}
            </div>
          )
        })}
      </div>

      <div className="icon-rail__bottom">
        <button
          type="button"
          className={`rail-avatar${activePanel === 'usage' ? ' is-active' : ''}`}
          aria-label="模型配额与用量"
          aria-expanded={activePanel === 'usage'}
          data-tooltip={`每周 · 剩余 ${usagePercent}%`}
          onClick={() => onPanelToggle('usage')}
        >
          <UsageQuotaIcon percent={usagePercent} />
        </button>
        <button
          type="button"
          className={`rail-avatar rail-avatar--photo${activePanel === 'profile' ? ' is-active' : ''}`}
          aria-label="账户与个人资料"
          aria-expanded={activePanel === 'profile'}
          data-tooltip={profileName}
          onClick={() => onPanelToggle('profile')}
        >
          <span className="rail-avatar__circle">{initial}</span>
        </button>
      </div>
    </aside>
  )
})
