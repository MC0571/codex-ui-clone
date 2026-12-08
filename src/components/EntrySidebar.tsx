import {
  Bell,
  FileText,
  Folder,
  LayoutGrid,
  Plus,
  Search,
  Trash2,
  UserRound,
  Users,
} from 'lucide-react'
import { useState } from 'react'
import { libraryDocs, libraryRecent, libraryRecentAll, libraryShortcuts } from '../lib/entries'
import type { DemoLibrary, LibraryCollection, LibraryEntry } from '../lib/library-workspace'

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
  actions?: React.ReactNode
}) {
  return (
    <header className="entry-sidebar__header">
      <h1>{title}</h1>
      {actions && <div className="entry-sidebar__actions">{actions}</div>}
    </header>
  )
}

export function EntrySidebar({ entry, workspace, onOpenSearch, onAction }: EntrySidebarProps) {
  const [recentExpanded, setRecentExpanded] = useState(false)
  const recent = (recentExpanded ? libraryRecentAll : libraryRecent).flatMap((title) => {
    const seed = libraryDocs.find((doc) => doc.title === title)
    const doc = seed && workspace.docs.find((item) => item.id === seed.id)
    return doc ? [doc] : []
  })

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
              <button type="button" className="entry-icon-button" aria-label="创建" onClick={() => window.dispatchEvent(new CustomEvent('codex:library-create'))}><Plus size={18} /></button>
              <button type="button" className="entry-icon-button" aria-label="通知" onClick={() => window.dispatchEvent(new CustomEvent('codex:library-notify'))}><Bell size={18} /></button>
              <button type="button" className="entry-icon-button" aria-label="搜索" aria-haspopup="dialog" onClick={onOpenSearch}><Search size={18} /></button>
            </>
          }
        />
        <div className="entry-sidebar__scroll">
          {collections.map((label, index) => {
            const icons = [<LayoutGrid size={16} />, <UserRound size={16} />, <Users size={16} />, <span className="google-g">G</span>]
            return <SidebarRow key={label} icon={icons[index]} active={workspace.collection === label} label={label} onClick={() => selectCollection(label)} />
          })}
          <div className="sidebar-section-label sidebar-section-label--entry">资料空间</div>
          {libraryShortcuts.map((item) => (
            <SidebarRow
              key={item.id}
              icon={<Folder size={16} />}
              label={item.title}
              onClick={() => {
                const match = workspace.docs.find((d) => d.title.includes(item.title))
                if (match) {
                  workspace.setOpened({ entry, id: match.id })
                } else {
                  workspace.createEntryDoc(entry, item.title, 'page', `# ${item.title}\n\n这里集中管理与「${item.title}」相关的页面、草稿与站点规范。`)
                }
                onAction?.(`已打开资料空间：${item.title}`)
              }}
            />
          ))}
          <div className="sidebar-section-label sidebar-section-label--entry">最近</div>
          {recent.map((doc) => (
            <SidebarRow key={doc.id} icon={<FileText size={16} />} label={doc.title || '未命名资料'} muted onClick={() => workspace.setOpened({ entry, id: doc.id })} />
          ))}
          <button type="button" className="sidebar-show-more" onClick={() => setRecentExpanded((value) => !value)}>{recentExpanded ? '收起显示' : '展开显示'}</button>
          <div className="entry-sidebar__bottom">
            <SidebarRow
              icon={<Trash2 size={16} />}
              label={workspace.trashedDocs.length > 0 ? `回收站 (${workspace.trashedDocs.length})` : '回收站'}
              active={workspace.collection === '回收站'}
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
  icon: React.ReactNode
  label: string
  active?: boolean
  muted?: boolean
  onClick?: () => void
}) {
  return (
    <button type="button" className={`entry-nav-row${active ? ' is-active' : ''}${muted ? ' is-muted' : ''}`} onClick={onClick}>
      <span className="entry-nav-row__icon">{icon}</span>
      <span className="entry-nav-row__label">{label}</span>
    </button>
  )
}
