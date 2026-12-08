import { useRef, useState, type ReactNode } from 'react'
import { useDismissible } from '../hooks/useDismissible'
import { CodeReviewBranchIcon, ScallopedHeartIcon, SitesGridIcon } from './icons/NavIcons'

export type MoreAction =
  | 'images'
  | 'gpts'
  | 'finance-market'
  | 'finance-budget'
  | 'sites-all'
  | 'sites-new'
  | 'sites-templates'
  | 'review-inbox'
  | 'review-new'
  | 'skills'
  | 'plugins'
  | 'maps'
  | 'developers'
  | 'health'
  | 'security'
  | 'profile'

interface MoreMenuProps {
  onClose: () => void
  onSelect: (action: MoreAction) => void
  onMouseEnter?: () => void
  onMouseLeave?: () => void
}

interface MoreMenuItem {
  id: string
  label: string
  icon: ReactNode
  action: MoreAction
  pinnable?: boolean
}

function FolderProjectIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M2.25 4.4C2.25 3.68 2.83 3.1 3.55 3.1H6.15C6.55 3.1 6.92 3.29 7.16 3.61L7.75 4.4H12.45C13.17 4.4 13.75 4.98 13.75 5.7V11.6C13.75 12.32 13.17 12.9 12.45 12.9H3.55C2.83 12.9 2.25 12.32 2.25 11.6V4.4Z"
        stroke="currentColor"
        strokeWidth="1.32"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ImagesStackIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect x="2.2" y="3.2" width="8.8" height="8.2" rx="2" stroke="currentColor" strokeWidth="1.3" />
      <path
        d="M11 4.6H12.4C13.17 4.6 13.8 5.23 13.8 6V11.4C13.8 12.17 13.17 12.8 12.4 12.8H5.6C4.95 12.8 4.4 12.35 4.25 11.75"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <circle cx="5.2" cy="6.1" r="0.95" fill="currentColor" />
      <path
        d="M3.2 10.2L5.5 7.9L7.2 9.5L8.6 8.1L10.2 9.8"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function FinanceSealIcon() {
  return (
    <svg width="16" height="16" viewBox="1.8 1.8 16.4 16.4" fill="none" aria-hidden="true">
      <path
        d="M15.82 12.41A2.75 2.75 0 0 1 12.41 15.82A2.75 2.75 0 0 1 7.59 15.82A2.75 2.75 0 0 1 4.18 12.41A2.75 2.75 0 0 1 4.18 7.59A2.75 2.75 0 0 1 7.59 4.18A2.75 2.75 0 0 1 12.41 4.18A2.75 2.75 0 0 1 15.82 7.59A2.75 2.75 0 0 1 15.82 12.41Z"
        stroke="currentColor"
        strokeWidth="1.32"
        strokeLinejoin="round"
      />
      <path
        d="M10 6.5V13.5M11.65 8.15C11.65 7.45 10.95 7 10 7C9.05 7 8.35 7.52 8.35 8.2C8.35 9.65 11.65 9.45 11.65 11.15C11.65 11.9 10.95 12.45 10 12.45C9.05 12.45 8.35 11.95 8.35 11.25"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function MapPinBaseIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M8 10.8C8 10.8 11.2 8.2 11.2 5.65C11.2 3.88 9.77 2.45 8 2.45C6.23 2.45 4.8 3.88 4.8 5.65C4.8 8.2 8 10.8 8 10.8Z"
        stroke="currentColor"
        strokeWidth="1.32"
        strokeLinejoin="round"
      />
      <circle cx="8" cy="5.6" r="1.15" stroke="currentColor" strokeWidth="1.2" />
      <path
        d="M4.2 11.4C2.9 11.72 2.2 12.18 2.2 12.68C2.2 13.48 4.8 14.05 8 14.05C11.2 14.05 13.8 13.48 13.8 12.68C13.8 12.18 13.1 11.72 11.8 11.4"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
    </svg>
  )
}

function GptHexIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M8 2.1L13.1 5.05V10.95L8 13.9L2.9 10.95V5.05L8 2.1Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path
        d="M8 8L13.1 5.05M8 8L2.9 5.05M8 8V13.9"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function OpenAiBlossomIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M11.2 3.2C9.55 3.2 8.15 4.28 7.68 5.78C6.12 6.08 4.92 7.45 4.92 9.1C4.92 9.75 5.1 10.36 5.42 10.88C4.68 12.22 4.82 13.9 5.82 15.1C6.2 16.65 7.58 17.8 9.24 17.8C9.88 17.8 10.48 17.62 11 17.32C12.32 18.08 14.02 17.95 15.22 16.95C16.75 16.58 17.92 15.2 17.92 13.52C17.92 12.88 17.74 12.28 17.44 11.75C18.18 10.42 18.04 8.72 17.04 7.52C16.66 5.98 15.28 4.82 13.62 4.82C12.98 4.82 12.38 5 11.86 5.3C11.65 5.18 11.42 3.2 11.2 3.2Z"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinejoin="round"
      />
      <path
        d="M9.6 7.8L13.8 10.2M13.8 7.8V12.6M13.8 12.6L9.6 15M9.6 15V10.2M9.6 10.2L13.8 7.8M9.6 7.8V12.6"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

const menuItems: MoreMenuItem[] = [
  { id: 'projects', label: '项目', icon: <FolderProjectIcon />, action: 'sites-templates' },
  { id: 'images', label: '图像', icon: <ImagesStackIcon />, action: 'images' },
  { id: 'health', label: '健康', icon: <ScallopedHeartIcon />, action: 'health', pinnable: true },
  { id: 'finance', label: '财务', icon: <FinanceSealIcon />, action: 'finance-market' },
  { id: 'sites', label: '站点', icon: <SitesGridIcon />, action: 'sites-all', pinnable: true },
  { id: 'maps', label: '地图', icon: <MapPinBaseIcon />, action: 'maps' },
  { id: 'gpts', label: 'GPT', icon: <GptHexIcon />, action: 'gpts' },
  { id: 'review', label: '代码审查', icon: <CodeReviewBranchIcon />, action: 'review-inbox', pinnable: true },
  { id: 'developers', label: 'OpenAI Developers', icon: <OpenAiBlossomIcon />, action: 'developers' },
]

function MenuPinIcon({ pinned }: { pinned: boolean }) {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M9.8 2.6L13.4 6.2L11.7 7.9L11.9 10.6L9.7 8.4L6.2 11.9L4.7 10.4L8.2 6.9L6 4.7L8.7 4.9L9.8 2.6Z"
        fill={pinned ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <path d="M5.4 10.6L2.8 13.2" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
    </svg>
  )
}

export function MoreMenu({ onClose, onSelect, onMouseEnter, onMouseLeave }: MoreMenuProps) {
  const [pinnedIds, setPinnedIds] = useState<string[]>(['health', 'sites', 'review'])
  const menuRef = useRef<HTMLDivElement>(null)

  useDismissible(true, [menuRef], onClose)

  const togglePin = (id: string) => {
    setPinnedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]))
  }

  return (
    <div
      ref={menuRef}
      className="more-menu more-menu--with-sub"
      role="menu"
      aria-label="更多功能"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onClick={(event) => event.stopPropagation()}
    >
      <div className="more-menu__primary">
        {menuItems.map((item) => {
          const isPinned = pinnedIds.includes(item.id)
          return (
            <div key={item.id} className="more-menu__row-wrap">
              <button
                type="button"
                role="menuitem"
                className="more-menu__item"
                onClick={() => {
                  onSelect(item.action)
                  onClose()
                }}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
              {item.pinnable && (
                <button
                  type="button"
                  className={`more-menu__pin${isPinned ? ' is-pinned' : ''}`}
                  aria-label={isPinned ? `取消固定 ${item.label}` : `固定 ${item.label}`}
                  aria-pressed={isPinned}
                  onClick={(event) => {
                    event.stopPropagation()
                    togglePin(item.id)
                  }}
                >
                  <MenuPinIcon pinned={isPinned} />
                </button>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
