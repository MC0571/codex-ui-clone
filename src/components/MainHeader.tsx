import {
  Archive,
  ArchiveRestore,
  Check,
  Columns2,
  Copy,
  Download,
  Edit3,
  Folder,
  Link2,
  MoreHorizontal,
  Pin,
  PinOff,
  Share,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useDismissible } from '../hooks/useDismissible'
import { useTransientFlag } from '../hooks/useSafeTimeout'

interface MainHeaderProps {
  mode?: 'thread' | 'home' | 'page'
  title: string
  pinned?: boolean
  archived?: boolean
  panelOpen?: boolean
  onTogglePanel?: () => void
  tabsOpen?: boolean
  onToggleTabs?: () => void
  onRename?: (newTitle: string) => void
  onTogglePin?: () => void
  onArchive?: () => void
  onDelete?: () => void
  onExportMarkdown?: () => void
  onCopyTranscript?: () => void
  onAction?: (message: string) => void
}

export function MainHeader({
  mode = 'thread',
  title,
  pinned,
  archived,
  panelOpen = false,
  onTogglePanel,
  tabsOpen = false,
  onToggleTabs,
  onRename,
  onTogglePin,
  onArchive,
  onDelete,
  onExportMarkdown,
  onCopyTranscript,
  onAction,
}: MainHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [renaming, setRenaming] = useState(false)
  const [renameValue, setRenameValue] = useState(title)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [copiedLink, triggerCopiedLink] = useTransientFlag(1500)
  const actionsRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setRenameValue(title)
    setRenaming(false)
    setConfirmDelete(false)
  }, [title])

  useDismissible(menuOpen, [actionsRef], () => {
    setMenuOpen(false)
    setConfirmDelete(false)
  })

  const commitRename = () => {
    const trimmed = renameValue.trim()
    if (trimmed && trimmed !== title) onRename?.(trimmed)
    setRenaming(false)
  }

  if (mode === 'home') {
    return (
      <div className="main-header main-header--topbar main-header--home">
        {!tabsOpen && (
          <div className="main-header__actions">
            {onTogglePanel && (
              <button
                type="button"
                className={`icon-button icon-button--quiet main-header__sliders${panelOpen ? ' is-active' : ''}`}
                aria-label="切换右侧摘要与来源面板"
                aria-pressed={panelOpen}
                onClick={onTogglePanel}
              >
                <SlidersHorizontal size={15} strokeWidth={1.7} />
              </button>
            )}
            {onToggleTabs && (
              <button
                type="button"
                className="icon-button icon-button--quiet"
                aria-label="切换右侧工作区标签页"
                aria-controls="file-workspace"
                aria-expanded={false}
                aria-pressed={false}
                onClick={onToggleTabs}
              >
                <Columns2 size={15} strokeWidth={1.7} />
              </button>
            )}
          </div>
        )}
      </div>
    )
  }

  if (mode === 'page') {
    return (
      <div className="main-header main-header--topbar main-header--page">
        <div className="main-header__title">
          <span>{title}</span>
        </div>
      </div>
    )
  }

  return (
    <div className="main-header main-header--topbar">
      <div className="main-header__title">
        <Folder size={15} strokeWidth={1.7} />
        {renaming ? (
          <input
            autoFocus
            className="main-header__rename-input"
            aria-label="编辑对话标题"
            value={renameValue}
            onChange={(event) => setRenameValue(event.currentTarget.value)}
            onBlur={commitRename}
            onKeyDown={(event) => {
              if (event.key === 'Enter') commitRename()
              else if (event.key === 'Escape') {
                setRenameValue(title)
                setRenaming(false)
              }
            }}
          />
        ) : (
          <span
            onDoubleClick={() => {
              if (onRename) {
                setRenameValue(title)
                setRenaming(true)
              }
            }}
          >
            {title}
          </span>
        )}
      </div>

      <div className="main-header__actions" ref={actionsRef}>
        <button
          type="button"
          className={`icon-button icon-button--quiet${menuOpen ? ' is-active' : ''}`}
          aria-label="对话更多选项"
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((o) => !o)}
        >
          <MoreHorizontal size={15} strokeWidth={1.7} />
        </button>

        <button
          type="button"
          className="icon-button icon-button--quiet"
          aria-label="共享对话"
          onClick={() => {
            navigator.clipboard?.writeText(window.location.href).catch(() => {})
            onAction?.('已复制对话分享链接')
          }}
        >
          <Share size={15} strokeWidth={1.7} />
        </button>

        {onTogglePanel && (
          <button
            type="button"
            className={`icon-button icon-button--quiet main-header__sliders${panelOpen ? ' is-active' : ''}`}
            aria-label="切换右侧摘要与来源面板"
            aria-pressed={panelOpen}
            onClick={onTogglePanel}
          >
            <SlidersHorizontal size={15} strokeWidth={1.7} />
          </button>
        )}

        {!tabsOpen && onToggleTabs && (
          <button
            type="button"
            className="icon-button icon-button--quiet"
            aria-label="切换右侧工作区标签页"
            aria-controls="file-workspace"
            aria-expanded={false}
            aria-pressed={false}
            onClick={onToggleTabs}
          >
            <Columns2 size={15} strokeWidth={1.7} />
          </button>
        )}

        {menuOpen && (
          <div className="codex-floating-menu header-menu-popover" role="menu" aria-label="对话管理菜单">
            <button
              type="button"
              role="menuitem"
              className="codex-floating-menu__item"
              onClick={() => {
                setMenuOpen(false)
                setRenameValue(title)
                setRenaming(true)
              }}
            >
              <Edit3 size={14} />
              <span>重命名对话</span>
            </button>
            <button
              type="button"
              role="menuitem"
              className="codex-floating-menu__item"
              onClick={() => {
                onTogglePin?.()
                setMenuOpen(false)
              }}
            >
              {pinned ? <PinOff size={14} /> : <Pin size={14} />}
              <span>{pinned ? '取消置顶' : '置顶对话'}</span>
            </button>
            <div className="codex-floating-menu__sep" />
            <button
              type="button"
              role="menuitem"
              className="codex-floating-menu__item"
              onClick={() => {
                navigator.clipboard?.writeText(window.location.href).catch(() => {})
                triggerCopiedLink()
                onAction?.('已复制当前对话链接')
              }}
            >
              {copiedLink ? <Check size={14} /> : <Link2 size={14} />}
              <span>{copiedLink ? '链接已复制' : '复制对话链接'}</span>
            </button>
            <button
              type="button"
              role="menuitem"
              className="codex-floating-menu__item"
              onClick={() => {
                onCopyTranscript?.()
                setMenuOpen(false)
              }}
            >
              <Copy size={14} />
              <span>复制完整记录</span>
            </button>
            <button
              type="button"
              role="menuitem"
              className="codex-floating-menu__item"
              onClick={() => {
                onExportMarkdown?.()
                setMenuOpen(false)
              }}
            >
              <Download size={14} />
              <span>导出为 Markdown</span>
            </button>
            <div className="codex-floating-menu__sep" />
            <button
              type="button"
              role="menuitem"
              className="codex-floating-menu__item"
              onClick={() => {
                onArchive?.()
                setMenuOpen(false)
              }}
            >
              {archived ? <ArchiveRestore size={14} /> : <Archive size={14} />}
              <span>{archived ? '从归档恢复' : '归档对话'}</span>
            </button>
            {confirmDelete ? (
              <button
                type="button"
                role="menuitem"
                className="codex-floating-menu__item is-danger"
                onClick={() => {
                  onDelete?.()
                  setMenuOpen(false)
                  setConfirmDelete(false)
                }}
              >
                <Trash2 size={14} />
                <span>确认删除</span>
              </button>
            ) : (
              <button
                type="button"
                role="menuitem"
                className="codex-floating-menu__item is-danger"
                onClick={() => setConfirmDelete(true)}
              >
                <Trash2 size={14} />
                <span>删除对话…</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
