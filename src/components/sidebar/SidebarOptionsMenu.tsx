import { ArrowUpDown, Check, ChevronRight, FolderPlus, PanelLeft } from 'lucide-react'
import { useRef, useState, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { useAnchoredPortal } from '../../hooks/useAnchoredPortal'
import { useDismissible } from '../../hooks/useDismissible'
import type { OrganizeBy, SortBy } from './FilterMenu'

interface SidebarOptionsMenuProps {
  open: boolean
  anchorRef: RefObject<HTMLButtonElement | null>
  organizeBy: OrganizeBy
  onOrganizeByChange: (value: OrganizeBy) => void
  sortBy: SortBy
  onSortByChange: (value: SortBy) => void
  showPinned: boolean
  onShowPinnedChange: (checked: boolean) => void
  showProjects: boolean
  onShowProjectsChange: (checked: boolean) => void
  showArchived: boolean
  onShowArchivedChange: (checked: boolean) => void
  archivedCount: number
  onCreateSection: () => void
  onClose: () => void
}

const organizeLabels: { value: OrganizeBy; label: string }[] = [
  { value: 'project', label: '按项目' },
  { value: 'folder', label: '按文件夹' },
  { value: 'connection', label: '按连接' },
  { value: 'list', label: '扁平列表' },
]

const sortLabels: { value: SortBy; label: string }[] = [
  { value: 'updated', label: '最后更新' },
  { value: 'manual', label: '手动排序' },
]

/**
 * Portaled options popover for the sidebar Projects header ("整理侧边栏" & "聊天排序方式").
 */
export function SidebarOptionsMenu({
  open,
  anchorRef,
  organizeBy,
  onOrganizeByChange,
  sortBy,
  onSortByChange,
  showPinned,
  onShowPinnedChange,
  showProjects,
  onShowProjectsChange,
  showArchived,
  onShowArchivedChange,
  archivedCount,
  onCreateSection,
  onClose,
}: SidebarOptionsMenuProps) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const [submenu, setSubmenu] = useState<'organize' | 'sort' | null>(null)
  const position = useAnchoredPortal(open, anchorRef, {
    width: 184,
    align: 'start',
    gap: 6,
    margin: 12,
  })

  useDismissible(open, [anchorRef, wrapRef], () => {
    setSubmenu(null)
    onClose()
  })

  if (!open || !position) return null

  return createPortal(
    <div
      ref={wrapRef}
      className="sidebar-options-wrap"
      style={{ top: position.top, left: position.left }}
      onMouseLeave={() => setSubmenu(null)}
    >
      <div className="sidebar-options-menu" role="menu" aria-label="项目列表选项">
        <button
          type="button"
          role="menuitem"
          aria-haspopup="menu"
          aria-expanded={submenu === 'organize'}
          className={`sidebar-options-menu__item${submenu === 'organize' ? ' is-active' : ''}`}
          onMouseEnter={() => setSubmenu('organize')}
          onClick={() => setSubmenu((current) => (current === 'organize' ? null : 'organize'))}
        >
          <PanelLeft size={15} strokeWidth={1.65} aria-hidden="true" />
          <span>整理侧边栏</span>
          <ChevronRight size={13} className="sidebar-options-menu__chevron" aria-hidden="true" />
        </button>
        <button
          type="button"
          role="menuitem"
          aria-haspopup="menu"
          aria-expanded={submenu === 'sort'}
          className={`sidebar-options-menu__item${submenu === 'sort' ? ' is-active' : ''}`}
          onMouseEnter={() => setSubmenu('sort')}
          onClick={() => setSubmenu((current) => (current === 'sort' ? null : 'sort'))}
        >
          <ArrowUpDown size={15} strokeWidth={1.65} aria-hidden="true" />
          <span>聊天排序方式</span>
          <ChevronRight size={13} className="sidebar-options-menu__chevron" aria-hidden="true" />
        </button>
      </div>

      {submenu === 'organize' && (
        <div className="sidebar-options-submenu" role="menu" aria-label="整理侧边栏">
          {organizeLabels.map((item) => (
            <button
              key={item.value}
              type="button"
              role="menuitemradio"
              aria-checked={organizeBy === item.value}
              className="sidebar-options-menu__item"
              onClick={() => {
                onOrganizeByChange(item.value)
                onClose()
              }}
            >
              <span>{item.label}</span>
              {organizeBy === item.value && <Check size={13} className="sidebar-options-menu__check" aria-hidden="true" />}
            </button>
          ))}
          <div className="codex-floating-menu__sep" />
          <button
            type="button"
            role="menuitemcheckbox"
            aria-checked={showPinned}
            className="sidebar-options-menu__item"
            onClick={() => onShowPinnedChange(!showPinned)}
          >
            <span>显示置顶</span>
            {showPinned && <Check size={13} className="sidebar-options-menu__check" aria-hidden="true" />}
          </button>
          <button
            type="button"
            role="menuitemcheckbox"
            aria-checked={showProjects}
            className="sidebar-options-menu__item"
            onClick={() => onShowProjectsChange(!showProjects)}
          >
            <span>显示项目</span>
            {showProjects && <Check size={13} className="sidebar-options-menu__check" aria-hidden="true" />}
          </button>
          <button
            type="button"
            role="menuitemcheckbox"
            aria-checked={showArchived}
            className="sidebar-options-menu__item"
            onClick={() => onShowArchivedChange(!showArchived)}
          >
            <span>显示已归档 ({archivedCount})</span>
            {showArchived && <Check size={13} className="sidebar-options-menu__check" aria-hidden="true" />}
          </button>
          <div className="codex-floating-menu__sep" />
          <button
            type="button"
            role="menuitem"
            className="sidebar-options-menu__item"
            onClick={() => {
              onCreateSection()
              setSubmenu(null)
              onClose()
            }}
          >
            <FolderPlus size={14} strokeWidth={1.65} aria-hidden="true" />
            <span>新建分区</span>
          </button>
        </div>
      )}

      {submenu === 'sort' && (
        <div className="sidebar-options-submenu" role="menu" aria-label="聊天排序方式">
          {sortLabels.map((item) => (
            <button
              key={item.value}
              type="button"
              role="menuitemradio"
              aria-checked={sortBy === item.value}
              className="sidebar-options-menu__item"
              onClick={() => {
                onSortByChange(item.value)
                onClose()
              }}
            >
              <span>{item.label}</span>
              {sortBy === item.value && <Check size={13} className="sidebar-options-menu__check" aria-hidden="true" />}
            </button>
          ))}
        </div>
      )}
    </div>,
    document.body,
  )
}
