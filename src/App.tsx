import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from 'react'
import { ChevronLeft, ChevronRight, PanelLeft, SquarePen } from 'lucide-react'
import type { RailSection, SubagentRun } from './lib/data'
import { IconRail } from './components/IconRail'
import { ChatSidebar } from './components/ChatSidebar'
import { useDemoCodeReview } from './hooks/useDemoCodeReview'
import { useDemoHealth } from './hooks/useDemoHealth'
import { useDemoPlugins } from './hooks/useDemoPlugins'
import { useDemoTasks } from './hooks/useDemoTasks'
import { useDemoSkills } from './hooks/useDemoSkills'
import { ThreadView, messagePlainText } from './components/ThreadView'
import { HomeView } from './components/HomeView'
import { MainHeader } from './components/MainHeader'
import { Toast } from './components/Toast'
import type { CommandAction, CommandRequest, CommandScope } from './components/CommandPalette'
import type { EntryId } from './components/EntrySidebar'
import { MoreMenu, type MoreAction } from './components/MoreMenu'
import type {
  AccessLevel,
  ComposerDraftSeed,
  ExecutionMode,
  ReasoningEffort,
} from './components/Composer'
import { HelpShortcutsDialog, SignOutDemoDialog } from './components/AppDialogs'
import { RightTabsHeader } from './components/right-tabs/RightTabsHeader'
import { useRightTabsController } from './components/right-tabs/useRightTabsController'
import { WorkspaceSplitHandle } from './components/WorkspaceSplitHandle'
import { TrafficLights } from './components/TrafficLights'
import { useDemoLibrary, type LibraryItem } from './lib/library-workspace'
import { getDemoUsage } from './lib/demo-account'
import type { WorkspaceRequest } from './lib/workspace-search'
import { usePreferences } from './lib/preferences'
import { getShortcutKey, readShortcutKey, sameShortcut, shortcutHint, shortcuts, type ShortcutId } from './lib/shortcuts'
import { MORE_ACTION_PROMPTS, RAIL_ENTRY_MAP } from './lib/app-navigation'
import { useHoverMenu } from './hooks/useHoverMenu'
import { useNavigationHistory } from './hooks/useNavigationHistory'
import { useSafeTimeout } from './hooks/useSafeTimeout'
import { useSidebarLayout } from './hooks/useSidebarLayout'
import { clampSidebarWidth } from './lib/sidebar-layout'
import { useThreadsStore } from './hooks/useThreadsStore'
import { buildMarkdownFilename, formatThreadMarkdown, formatThreadTranscript } from './lib/thread-export'

const CommandPalette = lazy(() => import('./components/CommandPalette').then((m) => ({ default: m.CommandPalette })))
const ProjectDialog = lazy(() => import('./components/ProjectDialog').then((m) => ({ default: m.ProjectDialog })))
const SettingsSidebar = lazy(() => import('./components/SettingsSidebar').then((m) => ({ default: m.SettingsSidebar })))
const SettingsView = lazy(() => import('./components/SettingsView').then((m) => ({ default: m.SettingsView })))
const EntryPage = lazy(() => import('./components/EntryPage').then((m) => ({ default: m.EntryPage })))
const EntrySidebar = lazy(() => import('./components/EntrySidebar').then((m) => ({ default: m.EntrySidebar })))
const PluginsPage = lazy(() => import('./components/PluginsWorkspace').then((m) => ({ default: m.PluginsPage })))
const PluginsSidebar = lazy(() => import('./components/PluginsWorkspace').then((m) => ({ default: m.PluginsSidebar })))
const ScheduledTasksPage = lazy(() => import('./components/ScheduledTasks').then((m) => ({ default: m.ScheduledTasksPage })))
const ScheduledTasksSidebar = lazy(() => import('./components/ScheduledTasks').then((m) => ({ default: m.ScheduledTasksSidebar })))
const CodeReviewPage = lazy(() => import('./components/CodeReviewWorkspace').then((m) => ({ default: m.CodeReviewPage })))
const CodeReviewSidebar = lazy(() => import('./components/CodeReviewWorkspace').then((m) => ({ default: m.CodeReviewSidebar })))
const HealthPage = lazy(() => import('./components/HealthWorkspace').then((m) => ({ default: m.HealthPage })))
const HealthSidebar = lazy(() => import('./components/HealthWorkspace').then((m) => ({ default: m.HealthSidebar })))
const SkillsPage = lazy(() => import('./components/SkillsWorkspace').then((m) => ({ default: m.SkillsPage })))
const ProfileMenu = lazy(() => import('./components/ProfileMenu').then((m) => ({ default: m.ProfileMenu })))
const UsageMenu = lazy(() => import('./components/ProfileMenu').then((m) => ({ default: m.UsageMenu })))
const RightTabsSidebar = lazy(() => import('./components/RightTabsSidebar').then((m) => ({ default: m.RightTabsSidebar })))

type View = 'thread' | 'home' | 'settings' | 'entry'

export default function App() {
  const demoTasks = useDemoTasks()
  const demoReview = useDemoCodeReview()
  const demoHealth = useDemoHealth()
  const demoLibrary = useDemoLibrary()
  const demoPlugins = useDemoPlugins()
  const demoSkills = useDemoSkills()
  const { preferences, update: updatePreference, reset: resetPreferences, resolvedTheme } = usePreferences()

  const [view, setView] = useState<View>('thread')
  const [railActive, setRailActive] = useState<RailSection>('home')
  const [entryId, setEntryId] = useState<EntryId>('library')
  const moreHoverMenu = useHoverMenu()
  const {
    open: moreMenuOpen,
    onMouseEnter: handleMoreMouseEnter,
    onMouseLeave: handleMoreMouseLeave,
    onToggle: handleMoreToggle,
    close: closeMoreMenu,
  } = moreHoverMenu
  const [railPanel, setRailPanel] = useState<'profile' | 'usage' | null>(null)
  const [settingsSection, setSettingsSection] = useState('account')
  const [draftSeed, setDraftSeed] = useState<ComposerDraftSeed | undefined>(undefined)
  const [rightPanelOpen, setRightPanelOpen] = useState(false)
  const [tabsSidebarOpen, setTabsSidebarOpen] = useState(false)
  const [workspaceExpanded, setWorkspaceExpanded] = useState(false)
  const {
    sidebarOpen,
    toggleSidebar,
    setSidebarWidth,
    appWindowRef,
    effectiveSidebarWidth,
    sidebarMin,
    sidebarMax,
  } = useSidebarLayout()
  const [workspaceMode, setWorkspaceMode] = useState<'codex' | 'chatgpt'>('codex')
  const [composerModel, setComposerModel] = useState('gpt-6.2-sol-max')
  const [composerEffort, setComposerEffort] = useState<ReasoningEffort>('max')
  const [composerMode, setComposerMode] = useState<ExecutionMode>('local')
  const [composerAccess, setComposerAccess] = useState<AccessLevel>('full')
  const [windowZoomed, setWindowZoomed] = useState(false)
  const [helpDialogOpen, setHelpDialogOpen] = useState(false)
  const [signOutDialogOpen, setSignOutDialogOpen] = useState(false)
  const [commandRequest, setCommandRequest] = useState<CommandRequest | null>(null)
  const [projectDialogOpen, setProjectDialogOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  const [hasOpenedCommandPalette, setHasOpenedCommandPalette] = useState(false)
  const [hasOpenedProjectDialog, setHasOpenedProjectDialog] = useState(false)
  const [hasOpenedProfileMenu, setHasOpenedProfileMenu] = useState(false)
  const [hasOpenedUsageMenu, setHasOpenedUsageMenu] = useState(false)
  const [hasOpenedWorkspace, setHasOpenedWorkspace] = useState(false)

  const nextCommandId = useRef(1)
  const nextDraftSeedId = useRef(1)
  const toastTimerRef = useRef<number | null>(null)
  const toastTimeouts = useSafeTimeout()

  const showToast = useCallback((message: string) => {
    setToast(message)
    toastTimeouts.clear(toastTimerRef.current)
    toastTimerRef.current = toastTimeouts.set(() => {
      toastTimerRef.current = null
      setToast(null)
    }, 2200)
  }, [toastTimeouts])

  const seedDraft = useCallback((text: string) => {
    setDraftSeed({ id: nextDraftSeedId.current++, text })
  }, [])

  const clearDraftSeed = useCallback(() => {
    setDraftSeed(undefined)
  }, [])

  const showThreadView = useCallback((options?: { keepDraft?: boolean }) => {
    setView('thread')
    setRailActive('home')
    setWorkspaceExpanded(false)
    if (!options?.keepDraft) {
      setDraftSeed({ id: nextDraftSeedId.current++, text: '' })
    }
  }, [])

  const showHomeView = useCallback((options?: { keepDraft?: boolean }) => {
    setView('home')
    setRailActive('home')
    setWorkspaceExpanded(false)
    if (!options?.keepDraft) {
      setDraftSeed({ id: nextDraftSeedId.current++, text: '' })
    }
  }, [])

  const navHistory = useNavigationHistory()

  const threadsStore = useThreadsStore({
    isHomeView: view === 'home',
    composerModel,
    composerEffort,
    composerMode,
    composerAccess,
    onRecordVisit: navHistory.recordVisit,
    onClearNavigation: navHistory.clearStacks,
    onShowThread: showThreadView,
    onShowHome: showHomeView,
    onClearDraft: clearDraftSeed,
    onToast: showToast,
  })

  const {
    threads,
    projects,
    activeThreadId,
    activeProjectId,
    generating,
    activeThread,
    activeProject,
    archivedThreads,
    archivedCount,
    submittedMessages,
    selectThread,
    jumpToThread,
    newChat,
    renameThread,
    togglePinThread,
    toggleUnreadThread,
    archiveThread,
    deleteThread,
    renameProject,
    forkFromMessage,
    updateMessageFeedback,
    stopGenerating,
    sendMessage,
    createProject,
    selectProject,
    openProject,
    clearActiveThread,
    restoreThread,
    restoreAllArchived,
    resetChats,
    resetSessionState,
  } = threadsStore

  const demoUsage = getDemoUsage(submittedMessages)

  const goBack = useCallback(() => {
    const target = navHistory.goBack(activeThreadId)
    if (target) jumpToThread(target)
  }, [navHistory, activeThreadId, jumpToThread])

  const goForward = useCallback(() => {
    const target = navHistory.goForward(activeThreadId)
    if (target) jumpToThread(target)
  }, [navHistory, activeThreadId, jumpToThread])

  const openSettings = useCallback((section = 'account') => {
    setTabsSidebarOpen(false)
    setWorkspaceExpanded(false)
    setView('settings')
    setSettingsSection(section)
    setCommandRequest(null)
    setRailPanel(null)
  }, [])

  const openCustomization = useCallback(() => {
    setEntryId('plugins')
    setRailActive('people')
    setView('entry')
  }, [])

  const tryDemoSkill = useCallback((skill: string) => {
    newChat()
    seedDraft(`请按「${skill}」的步骤处理这次任务。\n`)
  }, [newChat, seedDraft])

  const handleLibraryAskChat = useCallback((prompt: string) => {
    newChat()
    seedDraft(prompt)
  }, [newChat, seedDraft])

  const toggleTheme = useCallback(() => {
    updatePreference('theme', resolvedTheme === 'dark' ? 'light' : 'dark')
  }, [resolvedTheme, updatePreference])

  const isSettings = view === 'settings'
  const inChat = view === 'thread' || view === 'home'
  const showFileWorkspace = tabsSidebarOpen && inChat
  const showExpandedWorkspace = showFileWorkspace && workspaceExpanded
  const history = view === 'entry' && (entryId === 'tasks' ? demoTasks : entryId === 'code-review' ? demoReview : null)
  const keys = preferences.shortcutOverrides

  const closeFileWorkspace = useCallback(() => {
    setTabsSidebarOpen(false)
    setWorkspaceExpanded(false)
    window.requestAnimationFrame(() => {
      document.querySelector<HTMLButtonElement>('[aria-controls="file-workspace"][aria-expanded="false"]')?.focus({ preventScroll: true })
    })
  }, [])

  const toggleExpandedWorkspace = useCallback(() => {
    if (showExpandedWorkspace) {
      setWorkspaceExpanded(false)
      return
    }
    setHasOpenedWorkspace(true)
    setTabsSidebarOpen(true)
    setWorkspaceExpanded(true)
    const workspace = document.getElementById('file-workspace')
    if (!workspace?.contains(document.activeElement)) {
      window.requestAnimationFrame(() => workspace?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')?.focus({ preventScroll: true }))
    }
  }, [showExpandedWorkspace])

  const rightWorkspace = useRightTabsController({
    open: showFileWorkspace,
    expanded: showExpandedWorkspace,
    onClose: closeFileWorkspace,
    onToggleExpanded: toggleExpandedWorkspace,
    onAction: showToast,
  })
  const { openRequest } = rightWorkspace

  const toggleSummary = useCallback(() => {
    setRightPanelOpen((value) => !value)
  }, [])

  const toggleFileWorkspace = useCallback(() => {
    if (showFileWorkspace) {
      closeFileWorkspace()
    } else {
      setHasOpenedWorkspace(true)
      setTabsSidebarOpen(true)
    }
  }, [showFileWorkspace, closeFileWorkspace])

  const openCommandPalette = useCallback((scope: CommandScope) => {
    setHasOpenedCommandPalette(true)
    setCommandRequest({ scope, id: nextCommandId.current++ })
  }, [])

  const openAllSearch = useCallback(() => {
    openCommandPalette('all')
  }, [openCommandPalette])

  const openProjectDialog = useCallback(() => {
    setHasOpenedProjectDialog(true)
    setProjectDialogOpen(true)
  }, [])

  const openSearchDocument = useCallback((doc: LibraryItem) => {
    const entry = doc.kind === 'site' ? 'sites' : 'library'
    demoLibrary.selectCollection('全部')
    demoLibrary.setOpened({ entry, id: doc.id })
    setEntryId(entry)
    setRailActive(entry === 'sites' ? 'apps' : 'chats')
    setView('entry')
  }, [demoLibrary])

  const openWorkspace = useCallback((request: WorkspaceRequest) => {
    setHasOpenedWorkspace(true)
    setTabsSidebarOpen(true)
    openRequest(request)
  }, [openRequest])

  const openWorkspaceChanges = useCallback(() => {
    openWorkspace({ kind: 'changes' })
  }, [openWorkspace])

  const openWorkspaceFile = useCallback((path: string) => {
    openWorkspace({ kind: 'file', path })
  }, [openWorkspace])

  const openWorkspaceSideChat = useCallback((seedPrompt?: string) => {
    openWorkspace({ kind: 'side-chat', seedPrompt })
  }, [openWorkspace])

  const openWorkspaceSubagent = useCallback((sub: SubagentRun) => {
    openWorkspace({ kind: 'subagent', ...sub })
  }, [openWorkspace])

  const stepHistory = history ? history.stepHistory : null

  const shortcutActions = useMemo<Record<ShortcutId, (() => void) | undefined>>(() => ({
    'new-chat': newChat,
    search: () => openCommandPalette('chat'),
    'command-menu': openAllSearch,
    sidebar: toggleSidebar,
    back: stepHistory ? () => stepHistory(-1) : undefined,
    forward: stepHistory ? () => stepHistory(1) : undefined,
    'file-workspace': inChat ? toggleFileWorkspace : undefined,
    'full-view': inChat ? toggleExpandedWorkspace : undefined,
    changes: inChat ? openWorkspaceChanges : undefined,
    summary: view === 'thread' && !showFileWorkspace ? toggleSummary : undefined,
    settings: () => openSettings(),
    shortcuts: () => openSettings('shortcuts'),
  }), [
    newChat,
    openCommandPalette,
    openAllSearch,
    toggleSidebar,
    stepHistory,
    inChat,
    toggleFileWorkspace,
    toggleExpandedWorkspace,
    openWorkspaceChanges,
    view,
    showFileWorkspace,
    toggleSummary,
    openSettings,
  ])

  const actions = useMemo<CommandAction[]>(() => {
    const commands: { id: ShortcutId; label: string; icon: CommandAction['icon'] }[] = [
      { id: 'new-chat', label: '新聊天', icon: 'new' },
      { id: 'search', label: '搜索聊天', icon: 'search' },
      { id: 'settings', label: '打开设置', icon: 'settings' },
      { id: 'sidebar', label: sidebarOpen ? '隐藏侧边栏' : '显示侧边栏', icon: 'sidebar' },
      { id: 'file-workspace', label: showFileWorkspace ? '隐藏标签页' : '显示标签页', icon: 'tabs' },
      { id: 'full-view', label: showExpandedWorkspace ? '恢复分屏视图' : '进入完整视图', icon: 'tabs' },
      { id: 'changes', label: '打开变更标签页', icon: 'changes' },
      { id: 'shortcuts', label: '打开快捷键设置', icon: 'settings' },
    ]
    const list: CommandAction[] = commands.flatMap((command) => {
      const run = shortcutActions[command.id]
      return run ? [{ ...command, run, hint: shortcutHint(command.id, keys) }] : []
    })
    list.push(
      { id: 'theme', label: resolvedTheme === 'dark' ? '切换到浅色外观' : '切换到深色外观', icon: 'theme', run: toggleTheme },
      { id: 'project', label: '新建项目…', icon: 'project', run: openProjectDialog },
    )
    if (inChat) {
      list.push({ id: 'terminal', label: '打开终端', icon: 'terminal', run: () => openWorkspace({ kind: 'terminal' }) })
    }
    return list
  }, [
    sidebarOpen,
    showFileWorkspace,
    showExpandedWorkspace,
    shortcutActions,
    keys,
    resolvedTheme,
    toggleTheme,
    openProjectDialog,
    inChat,
    openWorkspace,
  ])

  const handleShortcuts = useEffectEvent((event: KeyboardEvent) => {
    if (event.defaultPrevented || event.isComposing) return
    if (event.key === 'Escape') {
      closeMoreMenu()
      setRailPanel(null)
      return
    }
    if (document.querySelector('dialog[open]')) return

    const key = readShortcutKey(event)
    if (!key) return
    const target = event.target
    const editing = target instanceof HTMLElement && (target.isContentEditable || target.matches('input, textarea'))
    if (editing && !event.altKey && /^[abcivuxyz]$/i.test(event.key)) return

    const match = shortcuts.find((item) => sameShortcut(getShortcutKey(item, keys), key))
    const run = match && shortcutActions[match.id]
    if (run) {
      event.preventDefault()
      run()
    }
  })

  useEffect(() => {
    const listener = (event: KeyboardEvent) => handleShortcuts(event)
    window.addEventListener('keydown', listener)
    return () => window.removeEventListener('keydown', listener)
  }, [])

  const handleRailSelect = useCallback((section: RailSection) => {
    setRailActive(section)
    closeMoreMenu()
    if (section === 'home') {
      newChat()
      return
    }
    if (section === 'more') {
      handleMoreToggle()
      return
    }
    const nextEntry = RAIL_ENTRY_MAP[section]
    if (nextEntry) {
      if (section === 'skills') demoPlugins.setSection('skills')
      if (section === 'people') demoPlugins.setSection('plugins')
      setEntryId(nextEntry)
      setView('entry')
    }
  }, [newChat, demoPlugins, closeMoreMenu, handleMoreToggle])

  const handlePanelToggle = useCallback((panel: 'profile' | 'usage') => {
    if (panel === 'profile') setHasOpenedProfileMenu(true)
    else setHasOpenedUsageMenu(true)
    setRailPanel((value) => (value === panel ? null : panel))
  }, [])

  const handleMoreSelect = useCallback((action: MoreAction) => {
    closeMoreMenu()
    switch (action) {
      case 'images':
        setEntryId('library')
        setRailActive('home')
        setView('entry')
        showToast('已打开资料库 · 图像视图')
        return
      case 'sites-all':
        setEntryId('sites')
        setRailActive('home')
        setView('entry')
        return
      case 'sites-new':
        setEntryId('sites')
        demoLibrary.create('sites', '未命名站点草稿', { kind: 'page', body: '在这里继续编写站点页面目标、导航结构与视觉规范。', preview: true })
        setView('entry')
        return
      case 'sites-templates':
        setEntryId('library')
        setView('entry')
        showToast('已进入资料库模板创建区')
        return
      case 'skills':
        demoPlugins.setSection('skills')
        setEntryId('plugins')
        setRailActive('skills')
        setView('entry')
        return
      case 'plugins':
        demoPlugins.setSection('plugins')
        setEntryId('plugins')
        setRailActive('skills')
        setView('entry')
        return
      case 'review-inbox':
        setEntryId('code-review')
        setRailActive('review')
        setView('entry')
        return
      case 'review-new':
        setEntryId('code-review')
        setRailActive('review')
        setView('entry')
        showToast('已切换到代码审查视图')
        return
      case 'health':
        setEntryId('health')
        setRailActive('health')
        setView('entry')
        return
      case 'profile':
        openSettings('account')
        return
      case 'gpts':
      case 'finance-market':
      case 'finance-budget':
      case 'maps':
      case 'developers':
      case 'security': {
        seedDraft(MORE_ACTION_PROMPTS[action] ?? '')
        setView('home')
        setRailActive('home')
        clearActiveThread()
        showToast('已准备好该场景的起手提示词，按 Enter 即可发送')
        return
      }
    }
  }, [demoLibrary, demoPlugins, openSettings, seedDraft, showToast, clearActiveThread, closeMoreMenu])

  const canGoBack = inChat ? navHistory.canGoBack : history ? history.canGoBack : false
  const canGoForward = inChat ? navHistory.canGoForward : history ? history.canGoForward : false

  const handleTitlebarBack = useCallback(() => {
    if (inChat) goBack()
    else if (history) history.stepHistory(-1)
  }, [inChat, goBack, history])

  const handleTitlebarForward = useCallback(() => {
    if (inChat) goForward()
    else if (history) history.stepHistory(1)
  }, [inChat, goForward, history])

  const handleExportThreadMarkdown = useCallback(() => {
    if (!activeThread) return
    const mdLines = formatThreadMarkdown(activeThread, messagePlainText)
    const blob = new Blob([mdLines], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = buildMarkdownFilename(activeThread.title)
    link.click()
    URL.revokeObjectURL(url)
    showToast('已导出对话为 Markdown 文件')
  }, [activeThread, showToast])

  const handleCopyThreadTranscript = useCallback(() => {
    if (!activeThread) return
    const transcript = formatThreadTranscript(activeThread, messagePlainText)
    navigator.clipboard?.writeText(transcript).catch(() => {})
    showToast('已复制完整对话记录')
  }, [activeThread, showToast])

  const handleRecordSkill = useCallback(() => {
    demoPlugins.setSection('skills')
    demoSkills.setAddMode('record')
  }, [demoPlugins, demoSkills])

  const handleOpenPluginSettings = useCallback(() => openSettings('plugins'), [openSettings])

  const handleTryPlugin = useCallback((prompt: string) => {
    newChat()
    seedDraft(prompt)
  }, [newChat, seedDraft])

  const handleQuickSend = useCallback((text: string) => {
    sendMessage({
      text,
      attachments: [],
      model: composerModel,
      effort: composerEffort,
      executionMode: composerMode,
      accessLevel: composerAccess,
    })
  }, [sendMessage, composerModel, composerEffort, composerMode, composerAccess])

  const closeRailPanel = useCallback(() => setRailPanel(null), [])
  const handleProfileNavigate = useCallback((section: string) => {
    setRailPanel(null)
    openSettings(section)
  }, [openSettings])

  const handleSwitchDemoAccount = useCallback(() => {
    const nextName = preferences.profile.name === 'Demo User' ? 'Codex Reviewer' : 'Demo User'
    updatePreference('profile', {
      ...preferences.profile,
      name: nextName,
      username: nextName === 'Demo User' ? 'demo_user' : 'codex_reviewer',
      email: nextName === 'Demo User' ? 'demo@codex.local' : 'reviewer@codex.local',
    })
    showToast(`已切换演示账户：${nextName}`)
  }, [preferences.profile, updatePreference, showToast])

  const handleManageUsage = useCallback(() => {
    setRailPanel(null)
    openSettings('usage')
  }, [openSettings])

  const handleUpgradeUsage = useCallback(() => {
    setRailPanel(null)
    openSettings('account')
  }, [openSettings])

  return (
    <div className={`desktop${windowZoomed ? ' is-zoomed-preview' : ''}`}>
      <div
        ref={appWindowRef}
        className="app-window"
        style={{ '--sidebar-width': `${effectiveSidebarWidth}px` } as CSSProperties}
      >
        <header
          className="window-titlebar"
          data-sidebar-open={sidebarOpen}
          data-expanded={showExpandedWorkspace}
        >
          <div
            className="window-titlebar__left"
            data-sidebar-open={sidebarOpen}
            data-expanded={showExpandedWorkspace}
          >
            <TrafficLights
              zoomed={windowZoomed}
              onClose={() => setSignOutDialogOpen(true)}
              onMinimize={() => showToast('演示窗口已模拟最小化触发')}
              onZoom={() => {
                setWindowZoomed((z) => !z)
                showToast(!windowZoomed ? '已切换为桌面浮动窗口视角' : '已还原全屏铺满视角')
              }}
            />
            <button
              type="button"
              className="titlebar-sidebar-toggle"
              aria-label={sidebarOpen ? '隐藏侧边栏' : '显示侧边栏'}
              aria-expanded={sidebarOpen}
              onClick={toggleSidebar}
            >
              <PanelLeft size={16} strokeWidth={1.7} />
            </button>
            <div className="titlebar-history" aria-label="浏览历史">
              <button type="button" className="icon-button icon-button--quiet" aria-label="返回" disabled={!canGoBack} onClick={handleTitlebarBack}><ChevronLeft size={16} aria-hidden="true" /></button>
              <button type="button" className="icon-button icon-button--quiet" aria-label="前进" disabled={!canGoForward} onClick={handleTitlebarForward}><ChevronRight size={16} aria-hidden="true" /></button>
            </div>
            {!sidebarOpen && inChat && (
              <button type="button" className="titlebar-new-chat" aria-label="新聊天" onClick={() => newChat()}>
                <SquarePen size={16} strokeWidth={1.7} />
              </button>
            )}
          </div>

          {inChat && !showExpandedWorkspace && (
            <div className="window-titlebar__main">
              {activeThread ? (
                <MainHeader
                  mode="thread"
                  title={activeThread.title}
                  pinned={activeThread.pinned}
                  archived={activeThread.archived}
                  panelOpen={rightPanelOpen && !tabsSidebarOpen}
                  onTogglePanel={toggleSummary}
                  tabsOpen={showFileWorkspace}
                  onToggleTabs={toggleFileWorkspace}
                  onRename={(title) => renameThread(activeThread.id, title)}
                  onTogglePin={() => togglePinThread(activeThread.id)}
                  onArchive={() => archiveThread(activeThread.id)}
                  onDelete={() => deleteThread(activeThread.id)}
                  onExportMarkdown={handleExportThreadMarkdown}
                  onCopyTranscript={handleCopyThreadTranscript}
                  onAction={showToast}
                />
              ) : (
                <MainHeader
                  mode="home"
                  title={activeProject?.name ?? 'Northstar'}
                  panelOpen={rightPanelOpen && !tabsSidebarOpen}
                  onTogglePanel={toggleSummary}
                  tabsOpen={showFileWorkspace}
                  onToggleTabs={toggleFileWorkspace}
                  onAction={showToast}
                />
              )}
            </div>
          )}

          {showFileWorkspace && <RightTabsHeader controller={rightWorkspace} expanded={showExpandedWorkspace} />}
        </header>

        <div className={`app-body${sidebarOpen ? '' : ' sidebar-collapsed'}`}>
          <IconRail
            active={railActive}
            moreOpen={moreMenuOpen}
            onSelect={handleRailSelect}
            onMoreClick={handleMoreToggle}
            onMoreMouseEnter={handleMoreMouseEnter}
            onMoreMouseLeave={handleMoreMouseLeave}
            profileName={preferences.profile.name}
            usagePercent={demoUsage.percent}
            activePanel={railPanel}
            onPanelToggle={handlePanelToggle}
          />

          {sidebarOpen && (isSettings || view === 'entry' ? (
            <Suspense fallback={null}>
              {isSettings ? (
                <SettingsSidebar active={settingsSection} onSelect={setSettingsSection} profileName={preferences.profile.name} />
              ) : entryId === 'tasks' ? (
                <ScheduledTasksSidebar workspace={demoTasks} />
              ) : entryId === 'code-review' ? (
                <CodeReviewSidebar workspace={demoReview} />
              ) : entryId === 'health' ? (
                <HealthSidebar workspace={demoHealth} onAction={showToast} />
              ) : entryId === 'plugins' ? (
                <PluginsSidebar workspace={demoPlugins} />
              ) : (
                <EntrySidebar entry={entryId} workspace={demoLibrary} onOpenSearch={openAllSearch} onAction={showToast} />
              )}
            </Suspense>
          ) : (
            <ChatSidebar
              threads={threads}
              projects={projects}
              activeThreadId={activeThreadId}
              activeProjectId={activeProjectId}
              workspaceMode={workspaceMode}
              onWorkspaceModeChange={setWorkspaceMode}
              onSelectThread={selectThread}
              onNewChat={newChat}
              onOpenProject={openProject}
              onOpenSearch={openAllSearch}
              onOpenProjectDialog={openProjectDialog}
              onRenameThread={renameThread}
              onTogglePinThread={togglePinThread}
              onToggleUnreadThread={toggleUnreadThread}
              onArchiveThread={archiveThread}
              onDeleteThread={deleteThread}
              onRenameProject={renameProject}
              onAction={showToast}
            />
          ))}

          {sidebarOpen && inChat && (
            <WorkspaceSplitHandle
              side="left"
              label="调整侧边栏宽度"
              targetId="app-sidebar"
              width={effectiveSidebarWidth}
              min={sidebarMin}
              max={sidebarMax}
              onResize={(width) => setSidebarWidth(clampSidebarWidth(width))}
            />
          )}

          <div className="main-workspace" ref={rightWorkspace.workspaceRef} data-expanded={showExpandedWorkspace} data-files-open={showFileWorkspace}>
            {isSettings || view === 'entry' ? (
              <Suspense fallback={null}>
                {isSettings ? (
                  <SettingsView
                    section={settingsSection}
                    theme={preferences.theme}
                    preferences={preferences}
                    installedPlugins={demoPlugins.installedItems}
                    profile={preferences.profile}
                    onProfileChange={(profile) => updatePreference('profile', profile)}
                    usage={demoUsage}
                    onResetChats={resetChats}
                    archivedCount={archivedCount}
                    archivedThreads={archivedThreads}
                    onRestoreThread={restoreThread}
                    onRestoreAllArchived={restoreAllArchived}
                    onPreferenceChange={updatePreference}
                    onThemeChange={(next) => updatePreference('theme', next)}
                    onResetPreferences={resetPreferences}
                    onAction={showToast}
                    onBrowseCustomization={openCustomization}
                  />
                ) : entryId === 'tasks' ? (
                  <ScheduledTasksPage workspace={demoTasks} />
                ) : entryId === 'code-review' ? (
                  <CodeReviewPage workspace={demoReview} sidebarOpen={sidebarOpen} />
                ) : entryId === 'plugins' ? (
                  demoPlugins.section === 'skills' ? (
                    <SkillsPage
                      workspace={demoSkills}
                      onOpenPlugins={() => demoPlugins.setSection('plugins')}
                      onOpenSettings={() => openSettings('plugins')}
                      onTry={tryDemoSkill}
                      onAction={showToast}
                    />
                  ) : (
                    <PluginsPage
                      workspace={demoPlugins}
                      onAction={showToast}
                      onRecordSkill={handleRecordSkill}
                      onOpenSettings={handleOpenPluginSettings}
                      onTry={handleTryPlugin}
                    />
                  )
                ) : entryId === 'health' ? (
                  <HealthPage workspace={demoHealth} onAction={showToast} />
                ) : (
                  <EntryPage entry={entryId} workspace={demoLibrary} onAskChat={handleLibraryAskChat} onAction={showToast} />
                )}
              </Suspense>
            ) : activeThread ? (
              <ThreadView
                messages={activeThread.messages}
                draftSeed={draftSeed}
                onSend={sendMessage}
                generating={generating}
                onStop={stopGenerating}
                rightPanelOpen={rightPanelOpen && !tabsSidebarOpen}
                onTogglePanel={toggleSummary}
                onAction={showToast}
                onForkFromMessage={forkFromMessage}
                onMessageFeedback={updateMessageFeedback}
                onOpenChanges={openWorkspaceChanges}
                onOpenFile={openWorkspaceFile}
                onOpenSideChat={openWorkspaceSideChat}
                onOpenSubagent={openWorkspaceSubagent}
                enterBehavior={preferences.enterBehavior}
                model={composerModel}
                onModelChange={setComposerModel}
                effort={composerEffort}
                onEffortChange={setComposerEffort}
                executionMode={composerMode}
                onExecutionModeChange={setComposerMode}
                accessLevel={composerAccess}
                onAccessLevelChange={setComposerAccess}
              />
            ) : (
              <HomeView
                projectName={activeProject?.name ?? 'Northstar'}
                projects={projects}
                activeProjectId={activeProjectId}
                onSelectProject={selectProject}
                onOpenProjectDialog={openProjectDialog}
                draftSeed={draftSeed}
                onSend={sendMessage}
                generating={generating}
                onStop={stopGenerating}
                panelOpen={rightPanelOpen}
                onTogglePanel={toggleSummary}
                tabsOpen={showFileWorkspace}
                onAction={showToast}
                onOpenChanges={openWorkspaceChanges}
                onOpenFile={openWorkspaceFile}
                onOpenSideChat={openWorkspaceSideChat}
                onOpenSubagent={openWorkspaceSubagent}
                enterBehavior={preferences.enterBehavior}
                model={composerModel}
                onModelChange={setComposerModel}
                effort={composerEffort}
                onEffortChange={setComposerEffort}
                executionMode={composerMode}
                onExecutionModeChange={setComposerMode}
                accessLevel={composerAccess}
                onAccessLevelChange={setComposerAccess}
              />
            )}

            {(showFileWorkspace || hasOpenedWorkspace) && (
              <Suspense fallback={null}>
                <RightTabsSidebar
                  controller={rightWorkspace}
                  onQuickSend={handleQuickSend}
                />
              </Suspense>
            )}
          </div>
        </div>

        {moreMenuOpen && (
          <MoreMenu
            onClose={closeMoreMenu}
            onSelect={handleMoreSelect}
            onMouseEnter={handleMoreMouseEnter}
            onMouseLeave={handleMoreMouseLeave}
          />
        )}
        {(railPanel === 'profile' || hasOpenedProfileMenu) && (
          <Suspense fallback={null}>
            <ProfileMenu
              open={railPanel === 'profile'}
              profile={preferences.profile}
              onClose={closeRailPanel}
              onNavigate={handleProfileNavigate}
              onSwitchAccount={handleSwitchDemoAccount}
              onOpenHelp={() => setHelpDialogOpen(true)}
              onSignOut={() => setSignOutDialogOpen(true)}
            />
          </Suspense>
        )}
        {(railPanel === 'usage' || hasOpenedUsageMenu) && (
          <Suspense fallback={null}>
            <UsageMenu
              open={railPanel === 'usage'}
              usage={demoUsage}
              onClose={closeRailPanel}
              onManage={handleManageUsage}
              onUpgrade={handleUpgradeUsage}
            />
          </Suspense>
        )}
        {(commandRequest !== null || hasOpenedCommandPalette) && (
          <Suspense fallback={null}>
            <CommandPalette
              request={commandRequest}
              onClose={() => setCommandRequest(null)}
              actions={actions}
              threads={threads}
              docs={demoLibrary.docs}
              useWorkspaceFiles={inChat}
              onSelectThread={selectThread}
              onSelectDocument={openSearchDocument}
              onOpenWorkspace={openWorkspace}
            />
          </Suspense>
        )}
        {(projectDialogOpen || hasOpenedProjectDialog) && (
          <Suspense fallback={null}>
            <ProjectDialog
              open={projectDialogOpen}
              onClose={() => setProjectDialogOpen(false)}
              onCreate={createProject}
            />
          </Suspense>
        )}
        <HelpShortcutsDialog
          open={helpDialogOpen}
          keys={keys}
          onClose={() => setHelpDialogOpen(false)}
          onEditShortcuts={() => {
            setHelpDialogOpen(false)
            openSettings('shortcuts')
          }}
        />

        <SignOutDemoDialog
          open={signOutDialogOpen}
          onClose={() => setSignOutDialogOpen(false)}
          onResetSession={() => {
            resetPreferences()
            resetSessionState()
            setSignOutDialogOpen(false)
            showToast('已重置到本地初始演示会话')
          }}
        />

        <Toast message={toast} />
      </div>
    </div>
  )
}
