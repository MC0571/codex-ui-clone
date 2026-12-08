import { useRef, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { useAnchoredPortal } from '../../hooks/useAnchoredPortal'
import { useDismissible } from '../../hooks/useDismissible'
import { CodexCheckbox, CodexSegmented } from '../CodexControls'

export type OrganizeBy = 'project' | 'folder' | 'connection' | 'list'
export type SortBy = 'updated' | 'manual'
export type ContentFilter = 'all' | 'page' | 'slide' | 'sheet' | 'other'

interface FilterMenuProps {
  open: boolean
  anchorRef: RefObject<HTMLButtonElement | null>
  organizeBy: OrganizeBy
  onOrganizeByChange: (value: OrganizeBy) => void
  sortBy: SortBy
  onSortByChange: (value: SortBy) => void
  contentFilter: ContentFilter
  onContentFilterChange: (value: ContentFilter) => void
  showPinned: boolean
  onShowPinnedChange: (checked: boolean) => void
  showProjects: boolean
  onShowProjectsChange: (checked: boolean) => void
  showArchived: boolean
  onShowArchivedChange: (checked: boolean) => void
  archivedCount: number
  onClose: () => void
}

/**
 * Portaled sidebar list view filter and grouping popover, clamped cleanly within the viewport.
 */
export function FilterMenu({
  open,
  anchorRef,
  organizeBy,
  onOrganizeByChange,
  sortBy,
  onSortByChange,
  contentFilter,
  onContentFilterChange,
  showPinned,
  onShowPinnedChange,
  showProjects,
  onShowProjectsChange,
  showArchived,
  onShowArchivedChange,
  archivedCount,
  onClose,
}: FilterMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null)
  const position = useAnchoredPortal(open, anchorRef, {
    width: 268,
    align: 'end',
    gap: 6,
    margin: 12,
  })

  useDismissible(open, [anchorRef, menuRef], onClose)

  if (!open || !position) return null

  return createPortal(
    <div
      ref={menuRef}
      className="sidebar-filter-menu popover-card"
      style={{ position: 'fixed', top: position.top, left: position.left, right: 'auto', zIndex: 2100 }}
      role="dialog"
      aria-label="列表视图设置"
    >
      <div className="sidebar-filter-menu__label">整理方式</div>
      <CodexSegmented
        ariaLabel="整理方式"
        size="sm"
        value={organizeBy}
        onChange={onOrganizeByChange}
        options={[
          { value: 'project', label: '项目' },
          { value: 'folder', label: '文件夹' },
          { value: 'connection', label: '连接' },
          { value: 'list', label: '列表' },
        ]}
      />
      <div className="sidebar-filter-menu__label">排序方式</div>
      <CodexSegmented
        ariaLabel="排序方式"
        size="sm"
        value={sortBy}
        onChange={onSortByChange}
        options={[
          { value: 'updated', label: '最后更新' },
          { value: 'manual', label: '手动排序' },
        ]}
      />
      <div className="sidebar-filter-menu__label">类型筛选</div>
      <CodexSegmented
        ariaLabel="类型筛选"
        size="sm"
        value={contentFilter}
        onChange={onContentFilterChange}
        options={[
          { value: 'all', label: '全部' },
          { value: 'page', label: '页面' },
          { value: 'slide', label: '幻灯片' },
          { value: 'other', label: '其他' },
        ]}
      />
      <div className="sidebar-filter-checks">
        <CodexCheckbox checked={showPinned} onChange={onShowPinnedChange} label="显示置顶" />
        <CodexCheckbox checked={showProjects} onChange={onShowProjectsChange} label="显示项目" />
        <CodexCheckbox checked={showArchived} onChange={onShowArchivedChange} label={`显示已归档 (${archivedCount})`} />
      </div>
    </div>,
    document.body,
  )
}
