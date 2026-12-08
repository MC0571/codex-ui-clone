import {
  Archive,
  ArchiveRestore,
  Check,
  Edit3,
  FolderOpen,
  Mail,
  MailOpen,
  Pencil,
  Pin,
  PinOff,
  Plus,
  Trash2,
  X,
} from 'lucide-react'
import { useRef } from 'react'
import { createPortal } from 'react-dom'
import { useDismissible } from '../../hooks/useDismissible'
import type { Project, ProjectSection, Thread } from '../../lib/data'

export interface ContextMenuPosition {
  top: number
  left: number
}

interface ThreadContextMenuProps {
  thread: Thread | null
  position: ContextMenuPosition | null
  onClose: () => void
  onTogglePin: (id: string) => void
  onToggleUnread: (id: string) => void
  onStartRename: (thread: Thread) => void
  onArchive: (id: string) => void
  onDelete: (id: string) => void
}

/**
 * Portaled context menu for thread actions in the sidebar.
 */
export function ThreadContextMenu({
  thread,
  position,
  onClose,
  onTogglePin,
  onToggleUnread,
  onStartRename,
  onArchive,
  onDelete,
}: ThreadContextMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null)
  const open = Boolean(thread && position)

  useDismissible(open, [menuRef], onClose)

  if (!thread || !position) return null

  return createPortal(
    <div
      ref={menuRef}
      className="codex-floating-menu"
      style={{ position: 'fixed', top: position.top, left: position.left }}
      role="menu"
      aria-label="对话操作"
    >
      <button
        type="button"
        role="menuitem"
        className="codex-floating-menu__item"
        onClick={() => {
          onTogglePin(thread.id)
          onClose()
        }}
      >
        {thread.pinned ? <PinOff size={14} /> : <Pin size={14} />}
        <span>{thread.pinned ? '取消置顶' : '置顶对话'}</span>
      </button>
      <button
        type="button"
        role="menuitem"
        className="codex-floating-menu__item"
        onClick={() => {
          onToggleUnread(thread.id)
          onClose()
        }}
      >
        {thread.unread || thread.unreadCount ? <MailOpen size={14} /> : <Mail size={14} />}
        <span>{thread.unread || thread.unreadCount ? '标为已读' : '标为未读'}</span>
      </button>
      <button
        type="button"
        role="menuitem"
        className="codex-floating-menu__item"
        onClick={() => {
          onStartRename(thread)
          onClose()
        }}
      >
        <Edit3 size={14} />
        <span>重命名</span>
      </button>
      <div className="codex-floating-menu__sep" />
      <button
        type="button"
        role="menuitem"
        className="codex-floating-menu__item"
        onClick={() => {
          onArchive(thread.id)
          onClose()
        }}
      >
        {thread.archived ? <ArchiveRestore size={14} /> : <Archive size={14} />}
        <span>{thread.archived ? '取消归档' : '归档对话'}</span>
      </button>
      <button
        type="button"
        role="menuitem"
        className="codex-floating-menu__item is-danger"
        onClick={() => {
          onDelete(thread.id)
          onClose()
        }}
      >
        <Trash2 size={14} />
        <span>删除对话</span>
      </button>
    </div>,
    document.body,
  )
}

interface ProjectContextMenuProps {
  project: Project | null
  position: ContextMenuPosition | null
  onClose: () => void
  onOpenProject: (id: string) => void
  onNewChat: (projectId: string) => void
  onStartRename: (project: Project) => void
}

/**
 * Portaled context menu for project actions in the sidebar.
 */
export function ProjectContextMenu({
  project,
  position,
  onClose,
  onOpenProject,
  onNewChat,
  onStartRename,
}: ProjectContextMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null)
  const open = Boolean(project && position)

  useDismissible(open, [menuRef], onClose)

  if (!project || !position) return null

  return createPortal(
    <div
      ref={menuRef}
      className="codex-floating-menu"
      style={{ position: 'fixed', top: position.top, left: position.left }}
      role="menu"
      aria-label="项目操作"
    >
      <button
        type="button"
        role="menuitem"
        className="codex-floating-menu__item"
        onClick={() => {
          onOpenProject(project.id)
          onClose()
        }}
      >
        <FolderOpen size={14} />
        <span>设为当前构建项目</span>
      </button>
      <button
        type="button"
        role="menuitem"
        className="codex-floating-menu__item"
        onClick={() => {
          onNewChat(project.id)
          onClose()
        }}
      >
        <Plus size={14} />
        <span>在项目中新建对话</span>
      </button>
      <button
        type="button"
        role="menuitem"
        className="codex-floating-menu__item"
        onClick={() => {
          onStartRename(project)
          onClose()
        }}
      >
        <Edit3 size={14} />
        <span>重命名项目</span>
      </button>
    </div>,
    document.body,
  )
}

interface SectionContextMenuProps {
  section: ProjectSection | null
  position: ContextMenuPosition | null
  onClose: () => void
  onStartRename: (section: ProjectSection) => void
  onMarkAllRead: (sectionId: string) => void
  onArchiveSection: (sectionId: string) => void
  onCreateSection: () => void
  onRemoveSection: (sectionId: string) => void
}

/**
 * Portaled context menu for project section header actions in the sidebar.
 */
export function SectionContextMenu({
  section,
  position,
  onClose,
  onStartRename,
  onMarkAllRead,
  onArchiveSection,
  onCreateSection,
  onRemoveSection,
}: SectionContextMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null)
  const open = Boolean(section && position)

  useDismissible(open, [menuRef], onClose)

  if (!section || !position) return null

  return createPortal(
    <div
      ref={menuRef}
      className="codex-floating-menu"
      style={{ position: 'fixed', top: position.top, left: position.left }}
      role="menu"
      aria-label="分区操作"
    >
      <button
        type="button"
        role="menuitem"
        className="codex-floating-menu__item"
        onClick={() => {
          onStartRename(section)
          onClose()
        }}
      >
        <Pencil size={14} />
        <span>重命名</span>
      </button>
      <div className="codex-floating-menu__sep" />
      <button
        type="button"
        role="menuitem"
        className="codex-floating-menu__item"
        disabled={!section.unreadDot}
        onClick={() => {
          onMarkAllRead(section.id)
          onClose()
        }}
      >
        <Check size={14} />
        <span>全部标为已读</span>
      </button>
      <button
        type="button"
        role="menuitem"
        className="codex-floating-menu__item"
        onClick={() => {
          onArchiveSection(section.id)
          onClose()
        }}
      >
        <Archive size={14} />
        <span>归档聊天</span>
      </button>
      <div className="codex-floating-menu__sep" />
      <button
        type="button"
        role="menuitem"
        className="codex-floating-menu__item"
        onClick={() => {
          onCreateSection()
          onClose()
        }}
      >
        <Plus size={14} />
        <span>新建分区</span>
      </button>
      <button
        type="button"
        role="menuitem"
        className="codex-floating-menu__item"
        onClick={() => {
          onRemoveSection(section.id)
          onClose()
        }}
      >
        <X size={14} />
        <span>移除分区</span>
      </button>
    </div>,
    document.body,
  )
}
