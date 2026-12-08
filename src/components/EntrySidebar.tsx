import {
  Bell,
  FileSpreadsheet,
  FileText,
  Globe2,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  Plus,
  Presentation,
  Search,
  Trash2,
  UserRound,
  Users,
} from 'lucide-react'
import { useState, type ReactNode } from 'react'
import type { DemoLibrary, LibraryCollection, LibraryEntry, LibraryItem } from '../lib/library-workspace'
import { GoogleDriveLogo } from './library/LibraryThumbnails'

export type EntryId = 'library' | 'tasks' | 'plugins' | 'code-review' | 'sites' | 'health'

interface EntrySidebarProps {
  entry: LibraryEntry
  workspace: DemoLibrary
  onOpenSearch: () => void
  onAction?: (message: string) => void
}

const collections = ['全部', '你的条目', '与你共享', 'Google Drive'] satisfies LibraryCollection[]

function EntryHeader({
  title,
  actions,
}: {
  title: string
  actions?: ReactNode
}) {
  return (
    <header className="entry-sidebar__header">
      <h1>{title}</h1>
      {actions && <div className="entry-sidebar__actions">{actions}</div>}
    </header>
  )
}

function RecentDocIcon({ doc }: { doc: LibraryItem }) {
  if (doc.kind === 'sheet') return <FileSpreadsheet size={15} strokeWidth={1.7} />
  if (doc.kind === 'slide') return <Presentation size={15} strokeWidth={1.7} />
  if (doc.kind === 'image') return <ImageIcon size={15} strokeWidth={1.7} />
  if (doc.kind === 'site') return <Globe2 size={15} strokeWidth={1.7} />
  return <FileText size={15} strokeWidth={1.7} />
}

export function EntrySidebar({ entry, workspace, onOpenSearch, onAction }: EntrySidebarProps) {
  const [recentExpanded, setRecentExpanded] = useState(false)
  const recentDocs = workspace.docs
    .filter((doc) => doc.kind !== 'site')
    .slice(0, recentExpanded ? 9 : 5)

  function selectCollection(label: LibraryCollection) {
    workspace.selectCollection(label)
    window.dispatchEvent(new Event('codex:library-collection'))
  }

  return (
    <aside className="entry-sidebar">
      <div className="entry-sidebar__inner">
        <EntryHeader
          title="资料空间"
          actions={
            <>
              <button
                type="button"
                className="entry-icon-button"
                aria-label="创建"
                onClick={() => window.dispatchEvent(new CustomEvent('codex:library-create'))}
              >
                <Plus size={18} />
              </button>
              <button
                type="button"
                className="entry-icon-button"
                aria-label="通知"
                onClick={() => window.dispatchEvent(new CustomEvent('codex:library-notify'))}
              >
                <Bell size={18} />
              </button>
              <button
                type="button"
                className="entry-icon-button"
                aria-label="搜索"
                aria-haspopup="dialog"
                onClick={onOpenSearch}
              >
                <Search size={18} />
              </button>
            </>
          }
        />

        <div className="entry-sidebar__scroll">
          {collections.map((label, index) => {
            const icons = [
              <LayoutGrid size={15} strokeWidth={1.7} />,
              <UserRound size={15} strokeWidth={1.7} />,
              <Users size={15} strokeWidth={1.7} />,
              <GoogleDriveLogo size={15} />,
            ]
            const isActive = workspace.collection === label && !workspace.openedSpaceId && !workspace.opened
            return (
              <SidebarRow
                key={label}
                icon={icons[index]}
                active={isActive}
                label={label}
                onClick={() => selectCollection(label)}
              />
            )
          })}

          <div className="sidebar-section-label sidebar-section-label--entry">资料空间</div>
          {workspace.spaces.map((space) => (
            <SidebarRow
              key={space.id}
              icon={<Layers size={15} strokeWidth={1.7} />}
              active={workspace.openedSpaceId === space.id}
              label={space.title}
              onClick={() => {
                workspace.openSpace(space.id)
                onAction?.(`已打开资料空间：${space.title}`)
              }}
            />
          ))}

          <div className="sidebar-section-label sidebar-section-label--entry">最近</div>
          {recentDocs.map((doc) => (
            <SidebarRow
              key={doc.id}
              icon={<RecentDocIcon doc={doc} />}
              label={doc.title || '未命名资料'}
              active={workspace.opened?.id === doc.id}
              muted
              onClick={() => workspace.openDoc(entry, doc.id)}
            />
          ))}
          <button
            type="button"
            className="sidebar-show-more"
            onClick={() => setRecentExpanded((value) => !value)}
          >
            {recentExpanded ? '收起显示' : '展开显示'}
          </button>

          <div className="entry-sidebar__bottom">
            <SidebarRow
              icon={<Trash2 size={15} strokeWidth={1.7} />}
              label={workspace.trashedDocs.length > 0 ? `回收站 (${workspace.trashedDocs.length})` : '回收站'}
              active={workspace.collection === '回收站' && !workspace.openedSpaceId && !workspace.opened}
              onClick={() => selectCollection('回收站')}
            />
          </div>
        </div>
      </div>
    </aside>
  )
}

function SidebarRow({
  icon,
  label,
  active = false,
  muted = false,
  onClick,
}: {
  icon: ReactNode
  label: string
  active?: boolean
  muted?: boolean
  onClick?: () => void
}) {
  return (
    <button
      type="button"
      className={`entry-nav-row${active ? ' is-active' : ''}${muted ? ' is-muted' : ''}`}
      onClick={onClick}
    >
      <span className="entry-nav-row__icon">{icon}</span>
      <span className="entry-nav-row__label">{label}</span>
    </button>
  )
}
