import {
  Check,
  ChevronDown,
  ChevronRight,
  Folder,
  FolderOpen,
  ListFilter,
  MessageCircleDashed,
  MoreHorizontal,
  Plus,
  Search,
  SlidersHorizontal,
  SquarePen,
} from 'lucide-react'
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useSidebarSections } from '../hooks/useSidebarSections'
import type { Project, Thread } from '../lib/data'
import { filterAndSortThreads } from '../lib/sidebar-threads'
import {
  ProjectContextMenu,
  SectionContextMenu,
  ThreadContextMenu,
  type ContextMenuPosition,
} from './sidebar/ContextMenus'
import { FilterMenu, type ContentFilter, type OrganizeBy, type SortBy } from './sidebar/FilterMenu'
import { ChatBubbleIcon, TiltedPinIcon } from './sidebar/SidebarIcons'
import { SidebarOptionsMenu } from './sidebar/SidebarOptionsMenu'
import { WorkspaceMenu, type WorkspaceMode } from './sidebar/WorkspaceMenu'

interface ChatSidebarProps {
  threads: Thread[]
  projects: Project[]
  activeThreadId: string | null
  activeProjectId: string
  workspaceMode?: WorkspaceMode
  onWorkspaceModeChange?: (mode: WorkspaceMode) => void
  onSelectThread: (id: string) => void
  onNewChat: (projectId?: string) => void
  onOpenProject: (id: string) => void
  onOpenSearch: () => void
  onOpenProjectDialog: () => void
  onRenameThread: (id: string, title: string) => void
  onTogglePinThread: (id: string) => void
  onToggleUnreadThread: (id: string) => void
  onArchiveThread: (id: string) => void
  onDeleteThread: (id: string) => void
  onRenameProject: (id: string, name: string) => void
  onAction: (message: string) => void
}

interface PositionedId extends ContextMenuPosition {
  id: string
}

export const ChatSidebar = memo(function ChatSidebar({
  threads,
  projects,
  activeThreadId,
  activeProjectId,
  workspaceMode = 'codex',
  onWorkspaceModeChange,
  onSelectThread,
  onNewChat,
  onOpenProject,
  onOpenSearch,
  onOpenProjectDialog,
  onRenameThread,
  onTogglePinThread,
  onToggleUnreadThread,
  onArchiveThread,
  onDeleteThread,
  onRenameProject,
  onAction,
}: ChatSidebarProps) {
  const [filterOpen, setFilterOpen] = useState(false)
  const [projectOptionsOpen, setProjectOptionsOpen] = useState(false)
  const [workspaceOpen, setWorkspaceOpen] = useState(false)
  const [organizeBy, setOrganizeBy] = useState<OrganizeBy>('project')
  const [sortBy, setSortBy] = useState<SortBy>('updated')
  const [showPinned, setShowPinned] = useState(true)
  const [showProjects, setShowProjects] = useState(true)
  const [showArchived, setShowArchived] = useState(false)
  const [contentFilter, setContentFilter] = useState<ContentFilter>('all')

  const [projectsSectionOpen, setProjectsSectionOpen] = useState(false)
  const [expandedProjects, setExpandedProjects] = useState<Record<string, boolean>>({})
  const [expandedLimits, setExpandedLimits] = useState<Record<string, boolean>>({})
  const [renamingId, setRenamingId] = useState<string | null>(null)
  const [renameText, setRenameText] = useState('')
  const [renamingProjectId, setRenamingProjectId] = useState<string | null>(null)
  const [projectRenameText, setProjectRenameText] = useState('')

  const [threadMenu, setThreadMenu] = useState<PositionedId | null>(null)
  const [projectMenu, setProjectMenu] = useState<PositionedId | null>(null)
  const [sectionMenu, setSectionMenu] = useState<PositionedId | null>(null)
  const [sectionTooltip, setSectionTooltip] = useState<{ text: string; left: number; top: number } | null>(null)

  const workspaceBtnRef = useRef<HTMLButtonElement>(null)
  const filterBtnRef = useRef<HTMLButtonElement>(null)
  const projectOptionsBtnRef = useRef<HTMLButtonElement>(null)

  const showSectionTooltip = useCallback((text: string, el: HTMLElement) => {
    const rect = el.getBoundingClientRect()
    setSectionTooltip({ text, left: rect.left + rect.width / 2, top: rect.top - 6 })
  }, [])

  const hideSectionTooltip = useCallback(() => {
    setSectionTooltip(null)
  }, [])

  const closeWorkspace = useCallback(() => setWorkspaceOpen(false), [])
  const closeFilter = useCallback(() => setFilterOpen(false), [])
  const closeProjectOptions = useCallback(() => setProjectOptionsOpen(false), [])
  const closeThreadMenu = useCallback(() => setThreadMenu(null), [])
  const closeProjectMenu = useCallback(() => setProjectMenu(null), [])
  const closeSectionMenu = useCallback(() => setSectionMenu(null), [])

  const archivedCount = useMemo(() => threads.filter((t) => t.archived).length, [threads])

  const visibleThreads = useMemo(
    () => filterAndSortThreads(threads, { showArchived, contentFilter, sortBy }),
    [threads, showArchived, contentFilter, sortBy],
  )

  const ephemeralThread = visibleThreads.find((t) => t.ephemeral)
  const pinnedThreads = showPinned
    ? visibleThreads.filter((t) => t.pinned && !t.archived && !t.ephemeral)
    : []
  const currentProject = projects.find((p) => p.id === activeProjectId) ?? projects[0]
  const otherProjects = projects.filter((p) => p.id !== currentProject?.id)

  const {
    sections,
    expandedSections,
    renamingSectionId,
    sectionRenameText,
    setSectionRenameText,
    getProjectSectionId,
    toggleSection,
    createSection,
    startRenameSection,
    commitSectionRename,
    cancelRenameSection,
    markSectionAllRead,
    archiveSectionThreads,
    removeSection,
  } = useSidebarSections({
    threads,
    visibleThreads,
    otherProjects,
    onToggleUnreadThread,
    onArchiveThread,
    onAction,
  })

  const ungroupedProjects = otherProjects.filter((p) => !getProjectSectionId(p))

  const isRenaming = renamingId !== null || renamingProjectId !== null || renamingSectionId !== null
  useEffect(() => {
    if (!isRenaming) return
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setRenamingId(null)
      setRenamingProjectId(null)
      cancelRenameSection()
    }
    document.addEventListener('keydown', handleEsc)
    return () => document.removeEventListener('keydown', handleEsc)
  }, [isRenaming, cancelRenameSection])

  const hasNonDefaultFilter =
    organizeBy !== 'project' ||
    sortBy !== 'updated' ||
    !showPinned ||
    !showProjects ||
    showArchived ||
    contentFilter !== 'all'

  const openThreadMenu = (threadId: string, anchor: HTMLElement) => {
    const rect = anchor.getBoundingClientRect()
    setProjectMenu(null)
    setSectionMenu(null)
    setProjectOptionsOpen(false)
    setThreadMenu({
      id: threadId,
      top: Math.min(window.innerHeight - 210, rect.bottom + 4),
      left: Math.min(window.innerWidth - 205, rect.left),
    })
  }

  const openProjectMenu = (projectId: string, anchor: HTMLElement) => {
    const rect = anchor.getBoundingClientRect()
    setThreadMenu(null)
    setSectionMenu(null)
    setProjectOptionsOpen(false)
    setProjectMenu({
      id: projectId,
      top: Math.min(window.innerHeight - 160, rect.bottom + 4),
      left: Math.min(window.innerWidth - 190, rect.left),
    })
  }

  const openSectionMenu = (sectionId: string, anchor: HTMLElement) => {
    const rect = anchor.getBoundingClientRect()
    setThreadMenu(null)
    setProjectMenu(null)
    setProjectOptionsOpen(false)
    setSectionMenu({
      id: sectionId,
      top: Math.min(window.innerHeight - 230, rect.bottom + 4),
      left: Math.min(window.innerWidth - 195, rect.left),
    })
  }

  const commitThreadRename = (threadId: string) => {
    const next = renameText.trim()
    if (next) onRenameThread(threadId, next)
    setRenamingId(null)
  }

  const commitProjectRename = (projectId: string) => {
    const next = projectRenameText.trim()
    if (next) onRenameProject(projectId, next)
    setRenamingProjectId(null)
  }

  const renderLeadingIcon = (thread: Thread) => {
    if (thread.ephemeral) {
      return <MessageCircleDashed size={15} strokeWidth={1.7} className="thread-row__icon" />
    }
    if (thread.pinned && thread.kind === 'folder') {
      return <Folder size={14} strokeWidth={1.7} className="thread-row__icon" />
    }
    return <ChatBubbleIcon />
  }

  const renderThreadRow = (thread: Thread, variant: 'pinned' | 'project-child' = 'pinned') => {
    const active = thread.id === activeThreadId
    if (renamingId === thread.id) {
      return (
        <div key={thread.id} className="thread-row thread-row--editing">
          <input
            autoFocus
            value={renameText}
            onChange={(event) => setRenameText(event.currentTarget.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                commitThreadRename(thread.id)
              } else if (event.key === 'Escape') {
                setRenamingId(null)
              }
            }}
            onBlur={() => commitThreadRename(thread.id)}
            aria-label="重命名对话"
          />
          <button
            type="button"
            className="thread-row__confirm"
            aria-label="确认重命名"
            onMouseDown={(event) => {
              event.preventDefault()
              commitThreadRename(thread.id)
            }}
          >
            <Check size={12} />
          </button>
        </div>
      )
    }

    const renderThreadActions = (item: Thread) => (
      <div className="thread-row__actions">
        <button
          type="button"
          className={`thread-row__action${item.pinned ? ' is-pinned' : ''}`}
          aria-label={item.pinned ? `取消置顶 ${item.title}` : `置顶 ${item.title}`}
          title={item.pinned ? '取消置顶' : '置顶'}
          onClick={(event) => {
            event.stopPropagation()
            onTogglePinThread(item.id)
          }}
        >
          <TiltedPinIcon pinned={Boolean(item.pinned)} />
        </button>
        <button
          type="button"
          className="thread-row__action thread-row__more"
          aria-label={`操作对话 ${item.title}`}
          onClick={(event) => {
            event.stopPropagation()
            openThreadMenu(item.id, event.currentTarget)
          }}
        >
          <MoreHorizontal size={14} strokeWidth={1.7} aria-hidden="true" />
        </button>
      </div>
    )

    if (variant === 'project-child') {
      return (
        <div key={thread.id} className={`thread-row-wrap thread-row-wrap--child${active ? ' is-active' : ''}`}>
          <button
            type="button"
            className={`project-thread-row${active ? ' is-active' : ''}`}
            aria-current={active ? 'page' : undefined}
            onClick={() => onSelectThread(thread.id)}
          >
            <span className="thread-row__title">{thread.title}</span>
          </button>
          {renderThreadActions(thread)}
        </div>
      )
    }

    return (
      <div key={thread.id} className={`thread-row-wrap${active ? ' is-active' : ''}`}>
        <button
          type="button"
          className={`thread-row${active ? ' is-active' : ''}`}
          aria-current={active ? 'page' : undefined}
          onClick={() => onSelectThread(thread.id)}
        >
          {renderLeadingIcon(thread)}
          <span className="thread-row__title">{thread.title}</span>
          {thread.unreadCount ? (
            <span className="sidebar-unread-badge" aria-label={`${thread.unreadCount} 条未读`}>
              {thread.unreadCount}
            </span>
          ) : thread.unread ? (
            <span className="sidebar-unread-dot" aria-label="未读" />
          ) : null}
        </button>
        {renderThreadActions(thread)}
      </div>
    )
  }

  const menuTargetThread = threadMenu ? (threads.find((t) => t.id === threadMenu.id) ?? null) : null
  const menuTargetProject = projectMenu ? (projects.find((p) => p.id === projectMenu.id) ?? null) : null
  const menuTargetSection = sectionMenu ? (sections.find((s) => s.id === sectionMenu.id) ?? null) : null

  const renderProjectThreadBlock = (project: Project, isPrimary: boolean) => {
    const projectThreads = visibleThreads.filter(
      (t) => t.projectId === project.id && (!showPinned || !t.pinned || t.archived),
    )
    const isExpanded = expandedProjects[project.id] ?? isPrimary
    const limitExpanded = expandedLimits[project.id] ?? false
    const displayed = limitExpanded ? projectThreads : projectThreads.slice(0, 4)
    const hiddenCount = projectThreads.length - displayed.length

    const isProjectActive = project.id === activeProjectId && activeThreadId === null

    return (
      <div key={project.id} className={isPrimary ? 'current-project-block' : undefined}>
        <div className={`thread-row-wrap${isProjectActive ? ' is-active' : ''}`}>
          {renamingProjectId === project.id ? (
            <div className="thread-row thread-row--editing">
              <input
                autoFocus
                value={projectRenameText}
                onChange={(event) => setProjectRenameText(event.currentTarget.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    commitProjectRename(project.id)
                  } else if (event.key === 'Escape') {
                    setRenamingProjectId(null)
                  }
                }}
                onBlur={() => commitProjectRename(project.id)}
                aria-label="重命名项目"
              />
            </div>
          ) : (
            <>
              <button
                type="button"
                className={`thread-row project-row${isProjectActive ? ' is-active' : ''}`}
                aria-expanded={isExpanded}
                onClick={() => {
                  if (isPrimary) {
                    setExpandedProjects((prev) => ({ ...prev, [project.id]: !isExpanded }))
                  } else {
                    onOpenProject(project.id)
                  }
                }}
              >
                {isExpanded ? <FolderOpen size={15} strokeWidth={1.7} /> : <Folder size={15} strokeWidth={1.7} />}
                <span className="thread-row__title">{project.name}</span>
              </button>
              <div className="thread-row__actions">
                <button
                  type="button"
                  className="thread-row__action thread-row__more"
                  aria-label={`操作项目 ${project.name}`}
                  onClick={(event) => {
                    event.stopPropagation()
                    openProjectMenu(project.id, event.currentTarget)
                  }}
                >
                  <MoreHorizontal size={14} strokeWidth={1.7} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="thread-row__action"
                  aria-label={`在 ${project.name} 中新建聊天`}
                  onClick={(event) => {
                    event.stopPropagation()
                    onNewChat(project.id)
                  }}
                >
                  <SquarePen size={13} strokeWidth={1.7} aria-hidden="true" />
                </button>
              </div>
            </>
          )}
        </div>

        {isExpanded && projectThreads.length > 0 && (
          <div className="project-thread-list">
            {displayed.map((t) => renderThreadRow(t, 'project-child'))}
            {hiddenCount > 0 && (
              <button
                type="button"
                className="show-more-link"
                onClick={() => setExpandedLimits((prev) => ({ ...prev, [project.id]: true }))}
              >
                展开显示
              </button>
            )}
            {limitExpanded && projectThreads.length > 4 && (
              <button
                type="button"
                className="show-more-link"
                onClick={() => setExpandedLimits((prev) => ({ ...prev, [project.id]: false }))}
              >
                收起显示
              </button>
            )}
          </div>
        )}
      </div>
    )
  }

  return (
    <aside id="app-sidebar" className="chat-sidebar" aria-label="对话与项目列表">
      <div className="sidebar-inner">
        <div className="workspace-header">
          <button
            ref={workspaceBtnRef}
            type="button"
            className="workspace-switcher"
            aria-expanded={workspaceOpen}
            onClick={() => {
              setFilterOpen(false)
              setWorkspaceOpen((o) => !o)
            }}
          >
            <span>{workspaceMode === 'codex' ? 'Codex' : 'ChatGPT'}</span>
            <ChevronDown size={14} strokeWidth={1.8} />
          </button>

          <WorkspaceMenu
            open={workspaceOpen}
            anchorRef={workspaceBtnRef}
            workspaceMode={workspaceMode}
            onSelectMode={(mode) => onWorkspaceModeChange?.(mode)}
            onClose={closeWorkspace}
            onAction={onAction}
          />

          <div className="workspace-header__actions">
            <div className="sidebar-filter-wrap">
              <button
                ref={filterBtnRef}
                type="button"
                className={`icon-button icon-button--quiet${filterOpen || hasNonDefaultFilter ? ' is-active' : ''}`}
                aria-label="筛选与整理对话"
                aria-expanded={filterOpen}
                onClick={() => {
                  setWorkspaceOpen(false)
                  setFilterOpen((o) => !o)
                }}
              >
                <ListFilter size={15} strokeWidth={1.7} />
              </button>

              <FilterMenu
                open={filterOpen}
                anchorRef={filterBtnRef}
                organizeBy={organizeBy}
                onOrganizeByChange={setOrganizeBy}
                sortBy={sortBy}
                onSortByChange={setSortBy}
                contentFilter={contentFilter}
                onContentFilterChange={setContentFilter}
                showPinned={showPinned}
                onShowPinnedChange={setShowPinned}
                showProjects={showProjects}
                onShowProjectsChange={setShowProjects}
                showArchived={showArchived}
                onShowArchivedChange={setShowArchived}
                archivedCount={archivedCount}
                onClose={closeFilter}
              />
            </div>

            <button
              type="button"
              className="icon-button icon-button--quiet"
              aria-label="搜索聊天和命令"
              aria-haspopup="dialog"
              onClick={onOpenSearch}
            >
              <Search size={15} strokeWidth={1.7} />
            </button>
          </div>
        </div>

        <div className="sidebar-scroll">
          <button
            type="button"
            className="thread-row new-chat-row"
            onClick={() => onNewChat()}
          >
            <SquarePen size={15} strokeWidth={1.7} />
            <span>新聊天</span>
          </button>

          {ephemeralThread && renderThreadRow(ephemeralThread)}

          {pinnedThreads.length > 0 && (
            <>
              <div className="sidebar-section-label">置顶</div>
              {pinnedThreads.map((t) => renderThreadRow(t))}
            </>
          )}

          {organizeBy === 'project' && showProjects ? (
            <>
              {currentProject && renderProjectThreadBlock(currentProject, true)}
              <div className={`sidebar-projects-header${projectOptionsOpen ? ' is-menu-open' : ''}`}>
                <button
                  type="button"
                  className="sidebar-section-toggle"
                  aria-expanded={projectsSectionOpen}
                  onClick={() => setProjectsSectionOpen((open) => !open)}
                >
                  <span>项目</span>
                  <ChevronRight size={13} strokeWidth={1.8} className={projectsSectionOpen ? 'is-open' : undefined} />
                </button>
                <div className="sidebar-projects-header__actions">
                  <button
                    ref={projectOptionsBtnRef}
                    type="button"
                    className="sidebar-section-icon-btn"
                    aria-label="选项"
                    aria-expanded={projectOptionsOpen}
                    onMouseEnter={(event) => {
                      if (!projectOptionsOpen) showSectionTooltip('选项', event.currentTarget)
                    }}
                    onFocus={(event) => {
                      if (!projectOptionsOpen) showSectionTooltip('选项', event.currentTarget)
                    }}
                    onMouseLeave={hideSectionTooltip}
                    onBlur={hideSectionTooltip}
                    onClick={() => {
                      hideSectionTooltip()
                      setFilterOpen(false)
                      setWorkspaceOpen(false)
                      setProjectOptionsOpen((open) => !open)
                    }}
                  >
                    <SlidersHorizontal size={14} strokeWidth={1.65} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="sidebar-section-icon-btn"
                    aria-label="新建项目"
                    onMouseEnter={(event) => showSectionTooltip('新建项目', event.currentTarget)}
                    onFocus={(event) => showSectionTooltip('新建项目', event.currentTarget)}
                    onMouseLeave={hideSectionTooltip}
                    onBlur={hideSectionTooltip}
                    onClick={() => {
                      hideSectionTooltip()
                      onOpenProjectDialog()
                    }}
                  >
                    <Plus size={15} strokeWidth={1.7} aria-hidden="true" />
                  </button>
                </div>
              </div>

              <SidebarOptionsMenu
                open={projectOptionsOpen}
                anchorRef={projectOptionsBtnRef}
                organizeBy={organizeBy}
                onOrganizeByChange={setOrganizeBy}
                sortBy={sortBy}
                onSortByChange={setSortBy}
                showPinned={showPinned}
                onShowPinnedChange={setShowPinned}
                showProjects={showProjects}
                onShowProjectsChange={setShowProjects}
                showArchived={showArchived}
                onShowArchivedChange={setShowArchived}
                archivedCount={archivedCount}
                onCreateSection={createSection}
                onClose={closeProjectOptions}
              />

              {projectsSectionOpen && ungroupedProjects.length > 0 && (
                <div className="sidebar-project-block">
                  {ungroupedProjects.map((project) => renderProjectThreadBlock(project, false))}
                </div>
              )}

              {sections.map((section) => {
                const isExpanded = expandedSections[section.id] ?? Boolean(section.defaultOpen)
                const sectionProjects = otherProjects.filter((p) => getProjectSectionId(p) === section.id)
                const isMenuOpen = sectionMenu?.id === section.id
                return (
                  <div key={section.id} className="sidebar-project-section">
                    <div className={`sidebar-group-header${isMenuOpen ? ' is-menu-open' : ''}`}>
                      {renamingSectionId === section.id ? (
                        <input
                          autoFocus
                          className="sidebar-group-rename"
                          value={sectionRenameText}
                          onChange={(event) => setSectionRenameText(event.currentTarget.value)}
                          onKeyDown={(event) => {
                            if (event.key === 'Enter') commitSectionRename(section.id)
                            else if (event.key === 'Escape') cancelRenameSection()
                          }}
                          onBlur={() => commitSectionRename(section.id)}
                          aria-label="重命名分区"
                        />
                      ) : (
                        <>
                          <button
                            type="button"
                            className="sidebar-section-toggle"
                            aria-expanded={isExpanded}
                            onClick={() => toggleSection(section.id, isExpanded)}
                          >
                            <span>{section.name}</span>
                            {isExpanded
                              ? <ChevronDown size={13} strokeWidth={1.8} />
                              : <ChevronRight size={13} strokeWidth={1.8} />}
                          </button>
                          {section.unreadDot && <span className="sidebar-group-header__dot" aria-label="未读" />}
                          <div className="sidebar-group-header__actions">
                            <button
                              type="button"
                              className="sidebar-section-icon-btn"
                              aria-label={`分区操作 ${section.name}`}
                              onClick={(event) => {
                                event.stopPropagation()
                                openSectionMenu(section.id, event.currentTarget)
                              }}
                            >
                              <MoreHorizontal size={14} strokeWidth={1.7} aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              className="sidebar-section-icon-btn"
                              aria-label={`在 ${section.name} 中新建聊天`}
                              onClick={(event) => {
                                event.stopPropagation()
                                onNewChat(sectionProjects[0]?.id)
                              }}
                            >
                              <SquarePen size={14} strokeWidth={1.65} aria-hidden="true" />
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                    {isExpanded && sectionProjects.length > 0 && (
                      <div className="sidebar-project-block">
                        {sectionProjects.map((project) => renderProjectThreadBlock(project, project.id === 'dot-codex'))}
                      </div>
                    )}
                  </div>
                )
              })}
            </>
          ) : organizeBy === 'folder' ? (
            <>
              <div className="sidebar-section-label">工作区文件夹</div>
              {visibleThreads.filter((t) => t.kind === 'folder').map((t) => renderThreadRow(t))}
              <div className="sidebar-section-label">自由对话</div>
              {visibleThreads.filter((t) => t.kind !== 'folder').map((t) => renderThreadRow(t))}
            </>
          ) : organizeBy === 'connection' ? (
            <>
              {Array.from(new Set(visibleThreads.map((t) => t.connection ?? '本地工作区'))).map((conn) => (
                <div key={conn}>
                  <div className="sidebar-section-label">{conn}</div>
                  {visibleThreads.filter((t) => (t.connection ?? '本地工作区') === conn).map((t) => renderThreadRow(t))}
                </div>
              ))}
            </>
          ) : (
            <>
              <div className="sidebar-section-label">全部对话</div>
              {visibleThreads.map((t) => renderThreadRow(t))}
            </>
          )}
        </div>
      </div>

      <ThreadContextMenu
        thread={menuTargetThread}
        position={threadMenu}
        onClose={closeThreadMenu}
        onTogglePin={onTogglePinThread}
        onToggleUnread={onToggleUnreadThread}
        onStartRename={(thread) => {
          setRenameText(thread.title)
          setRenamingId(thread.id)
        }}
        onArchive={onArchiveThread}
        onDelete={onDeleteThread}
      />

      <ProjectContextMenu
        project={menuTargetProject}
        position={projectMenu}
        onClose={closeProjectMenu}
        onOpenProject={onOpenProject}
        onNewChat={onNewChat}
        onStartRename={(project) => {
          setProjectRenameText(project.name)
          setRenamingProjectId(project.id)
        }}
      />

      <SectionContextMenu
        section={menuTargetSection}
        position={sectionMenu}
        onClose={closeSectionMenu}
        onStartRename={startRenameSection}
        onMarkAllRead={markSectionAllRead}
        onArchiveSection={archiveSectionThreads}
        onCreateSection={createSection}
        onRemoveSection={removeSection}
      />

      {sectionTooltip && createPortal(
        <div
          className="sidebar-portal-tooltip"
          role="tooltip"
          style={{ left: sectionTooltip.left, top: sectionTooltip.top }}
        >
          {sectionTooltip.text}
        </div>,
        document.body,
      )}
    </aside>
  )
})
