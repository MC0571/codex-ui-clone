import { Check } from 'lucide-react'
import { useRef, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { useAnchoredPortal } from '../../hooks/useAnchoredPortal'
import { useDismissible } from '../../hooks/useDismissible'

export type WorkspaceMode = 'codex' | 'chatgpt'

const WORKSPACE_OPTIONS: ReadonlyArray<{
  mode: WorkspaceMode
  title: string
  description: string
  actionMessage: string
}> = [
  {
    mode: 'codex',
    title: 'Codex',
    description: '代码仓库、工作区分支与任务代理',
    actionMessage: '已切换到 Codex 工作区',
  },
  {
    mode: 'chatgpt',
    title: 'ChatGPT',
    description: '通用对话、资料空间与快速检索',
    actionMessage: '已切换到 ChatGPT 对话视图',
  },
]

interface WorkspaceMenuProps {
  open: boolean
  anchorRef: RefObject<HTMLButtonElement | null>
  workspaceMode: WorkspaceMode
  onSelectMode: (mode: WorkspaceMode) => void
  onClose: () => void
  onAction: (message: string) => void
}

/**
 * Portaled workspace-mode switcher menu anchored below the sidebar workspace button.
 */
export function WorkspaceMenu({
  open,
  anchorRef,
  workspaceMode,
  onSelectMode,
  onClose,
  onAction,
}: WorkspaceMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null)
  const position = useAnchoredPortal(open, anchorRef, {
    width: 230,
    align: 'start',
    gap: 6,
    margin: 12,
  })

  useDismissible(open, [anchorRef, menuRef], onClose)

  if (!open || !position) return null

  return createPortal(
    <div
      ref={menuRef}
      className="sidebar-workspace-menu popover-card"
      style={{ position: 'fixed', top: position.top, left: position.left, right: 'auto', zIndex: 2100 }}
      role="menu"
    >
      {WORKSPACE_OPTIONS.map((option) => {
        const selected = workspaceMode === option.mode
        return (
          <button
            key={option.mode}
            type="button"
            role="menuitem"
            className={`sidebar-workspace-menu__row${selected ? ' is-selected' : ''}`}
            onClick={() => {
              onSelectMode(option.mode)
              onClose()
              onAction(option.actionMessage)
            }}
          >
            <span>
              <strong>{option.title}</strong>
              <small>{option.description}</small>
            </span>
            {selected && <Check size={14} />}
          </button>
        )
      })}
    </div>,
    document.body,
  )
}
