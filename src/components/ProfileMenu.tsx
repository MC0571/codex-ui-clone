import {
  ChevronRight,
  Gift,
  HelpCircle,
  LogOut,
  Settings,
  SlidersHorizontal,
  Sparkles,
  User,
} from 'lucide-react'
import { useRef } from 'react'
import { useDismissible } from '../hooks/useDismissible'
import { profileInitial, type DemoProfile, type DemoUsage } from '../lib/demo-account'
import { CodexProgress } from './CodexControls'

interface ProfileMenuProps {
  open: boolean
  profile: DemoProfile
  onClose: () => void
  onNavigate: (section: string) => void
  onSwitchAccount: () => void
  onOpenHelp: () => void
  onSignOut: () => void
}

export function ProfileMenu({
  open,
  profile,
  onClose,
  onNavigate,
  onSwitchAccount: _onSwitchAccount,
  onOpenHelp,
  onSignOut,
}: ProfileMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null)
  useDismissible(open, [menuRef], onClose)

  if (!open) return null

  return (
    <div className="popover-backdrop" onClick={onClose}>
      <div
        ref={menuRef}
        className="rail-popover rail-popover--profile"
        role="menu"
        aria-label="账户菜单"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="profile-header">
          <div className="profile-avatar-lg">{profileInitial(profile.name)}</div>
          <div className="profile-header__copy">
            <strong>{profile.name}</strong>
            <span>Pro</span>
          </div>
        </div>

        <div className="profile-divider" />

        <button
          type="button"
          className="profile-row"
          role="menuitem"
          onClick={() => {
            onClose()
            onNavigate('mini')
          }}
        >
          <Sparkles size={16} strokeWidth={1.6} />
          <span>显示智能伙伴</span>
        </button>

        <button
          type="button"
          className="profile-row"
          role="menuitem"
          onClick={() => {
            onClose()
            onNavigate('gift')
          }}
        >
          <Gift size={16} strokeWidth={1.6} />
          <span>邀请好友</span>
        </button>

        <button
          type="button"
          className="profile-row"
          role="menuitem"
          onClick={() => {
            onClose()
            onNavigate('personalization')
          }}
        >
          <SlidersHorizontal size={16} strokeWidth={1.6} />
          <span>个性化</span>
        </button>

        <button
          type="button"
          className="profile-row"
          role="menuitem"
          onClick={() => {
            onClose()
            onNavigate('account')
          }}
        >
          <User size={16} strokeWidth={1.6} />
          <span>个人资料</span>
        </button>

        <button
          type="button"
          className="profile-row"
          role="menuitem"
          onClick={() => {
            onClose()
            onNavigate('account')
          }}
        >
          <Settings size={16} strokeWidth={1.6} />
          <span>设置</span>
          <span className="profile-row__shortcut" aria-hidden="true">⌘,</span>
        </button>

        <div className="profile-divider" />

        <button
          type="button"
          className="profile-row"
          role="menuitem"
          onClick={() => {
            onClose()
            onOpenHelp()
          }}
        >
          <HelpCircle size={16} strokeWidth={1.6} />
          <span>帮助</span>
          <ChevronRight size={14} className="profile-row__chevron" />
        </button>

        <button
          type="button"
          className="profile-row"
          role="menuitem"
          onClick={() => {
            onClose()
            onSignOut()
          }}
        >
          <LogOut size={16} strokeWidth={1.6} />
          <span>退出登录</span>
        </button>
      </div>
    </div>
  )
}

interface UsageMenuProps {
  open: boolean
  usage: DemoUsage
  onClose: () => void
  onManage: () => void
  onUpgrade: () => void
}

export function UsageMenu({ open, usage, onClose, onManage, onUpgrade: _onUpgrade }: UsageMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null)
  useDismissible(open, [menuRef], onClose)

  if (!open) return null

  return (
    <div className="popover-backdrop" onClick={onClose}>
      <div
        ref={menuRef}
        className="rail-popover rail-popover--usage"
        role="dialog"
        aria-label="模型配额与用量"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="usage-popover__source">Usage source: Your Pro plan</div>
        <div className="usage-popover__divider" />
        <div className="usage-popover__rows">
          <div className="usage-popover__row">
            <span>Weekly limit</span>
            <span className="usage-popover__val">{usage.percent}% left</span>
          </div>
          <div className="usage-popover__row">
            <span>Credits</span>
            <span className="usage-popover__val">{usage.credits.toLocaleString('en-US')} credits</span>
          </div>
        </div>
        <div className="usage-popover__divider" />
        <div className="usage-popover__footer">
          <button
            type="button"
            className="usage-popover__manage"
            onClick={() => {
              onClose()
              onManage()
            }}
          >
            管理用量
          </button>
        </div>
      </div>
    </div>
  )
}

export function UsageSummary({ usage }: { usage: DemoUsage }) {
  return (
    <div className="usage-meter-card">
      <div className="usage-meter__top">
        <span>本周高速推理配额剩余</span>
        <strong>{usage.percent}%</strong>
      </div>
      <CodexProgress ariaLabel="本周演示配额剩余" value={usage.remaining} max={usage.limit} />
      <div className="usage-meter__sub">
        <span>已提交 {usage.submitted} 轮对话</span>
        <span>剩余 {usage.remaining} / {usage.limit}</span>
      </div>
    </div>
  )
}
