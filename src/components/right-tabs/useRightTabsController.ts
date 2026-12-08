import { useCallback, useEffect, useEffectEvent, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { changedFilePaths } from '../WorkspaceDiff'
import { newPageDraft, sampleDeck } from '../WorkspaceArtifacts'
import type { WorkspaceMatch, WorkspaceRequest } from '../../lib/workspace-search'
import {
  tabElementId,
  terminalTab,
  type LauncherTool,
  type RightTabsControllerInput,
  type TabState,
  type WorkspaceTab,
} from './types'

const RIGHT_TABS_WIDTH_STORAGE_KEY = 'codex-ui-clone:right-tabs-width'

const DEFAULT_PINNED_TOOLS: LauncherTool[] = ['file', 'terminal', 'page', 'slides', 'changes']

function readStoredRightTabsWidth(): number | null {
  try {
    const raw = window.localStorage.getItem(RIGHT_TABS_WIDTH_STORAGE_KEY)
    if (!raw || !raw.trim()) return null
    const parsed = Number(raw)
    if (!Number.isFinite(parsed) || parsed <= 0) return null
    return Math.round(parsed)
  } catch {
    return null
  }
}

export function useRightTabsController({ open, expanded, onClose, onToggleExpanded, onAction }: RightTabsControllerInput) {
  const [{ tabs, activeId }, setTabState] = useState<TabState>(() => ({
    tabs: [{ id: 1, kind: 'file', path: 'VISION.md', source: false }, terminalTab(2, 'Northstar')],
    activeId: 1,
  }))
  const [filter, setFilter] = useState('')
  const [treeVisible, setTreeVisible] = useState(true)
  const [expandedFolders, setExpandedFolders] = useState<string[]>([])
  const [searchOpen, setSearchOpen] = useState(false)
  const [pinnedTools, setPinnedTools] = useState<LauncherTool[]>(DEFAULT_PINNED_TOOLS)
  const [containerWidth, setContainerWidth] = useState(0)
  const [preferredWidth, setPreferredWidth] = useState<number | null>(readStoredRightTabsWidth)
  const nextId = useRef(3)
  const workspaceRef = useRef<HTMLDivElement>(null)
  const sidebarRef = useRef<HTMLElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const queryRef = useRef<HTMLInputElement>(null)
  const treeRef = useRef<HTMLElement>(null)
  const focusAfterUpdate = useRef<'tab' | 'query' | 'panel' | 'terminal' | null>(null)
  const pendingMatch = useRef<WorkspaceMatch | null>(null)
  const locateFrameRef = useRef<number | null>(null)

  const activeTab = tabs.find((tab) => tab.id === activeId) ?? tabs[0]
  const currentPath = activeTab.kind === 'file' ? activeTab.path : null
  const lineMatch = activeTab.kind === 'file' && activeTab.source ? activeTab.match : undefined
  const searchTerm = filter.trim().toLowerCase()
  const minMainWidth = Math.min(340, Math.floor(containerWidth * 0.48))
  const minWidth = Math.min(300, Math.floor(containerWidth * 0.44))
  const maxWidth = Math.max(minWidth, containerWidth - minMainWidth)
  const defaultWidth = containerWidth > 960
    ? Math.min(742, Math.round(containerWidth * 0.5))
    : Math.round(containerWidth * 0.48)
  const clampWidth = (width: number) => Math.max(minWidth, Math.min(maxWidth, Math.round(width)))
  const paneWidth = clampWidth(preferredWidth ?? defaultWidth)
  const isSplit = open && !expanded && containerWidth > 0

  useLayoutEffect(() => {
    const workspace = workspaceRef.current ?? sidebarRef.current?.parentElement
    if (!workspace) return
    const measure = () => setContainerWidth(workspace.clientWidth)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(workspace)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!open) setSearchOpen(false)
  }, [open])

  useEffect(() => {
    if (preferredWidth === null) return
    try {
      window.localStorage.setItem(RIGHT_TABS_WIDTH_STORAGE_KEY, String(Math.round(preferredWidth)))
    } catch {
      // Ignore storage failures in restricted browsing contexts.
    }
  }, [preferredWidth])

  useEffect(() => () => {
    if (locateFrameRef.current !== null) window.cancelAnimationFrame(locateFrameRef.current)
  }, [])

  const handleWorkspaceRequest = useEffectEvent((request: WorkspaceRequest) => {
    switch (request.kind) {
      case 'changes':
        openProjectChanges()
        break
      case 'terminal':
        openTerminal()
        break
      case 'file':
        if (request.match) openSearchMatch(request.match)
        else openFile(request.path)
        break
      case 'side-chat': {
        const id = nextId.current++
        const tab: WorkspaceTab = {
          id,
          kind: 'side-chat',
          input: request.seedPrompt ?? '',
          messages: [
            { role: 'assistant', text: '这里是右侧旁注对话标签。你可以在不打断主线任务的前提下快速核对细节、文件名或设计规范。' },
          ],
        }
        setTabState((current) => ({ tabs: [...current.tabs, tab], activeId: tab.id }))
        break
      }
      case 'subagent': {
        const existing = tabs.find((t) => t.kind === 'subagent' && t.name === request.name)
        if (existing) {
          selectTab(existing.id)
          break
        }
        const id = nextId.current++
        const tab: WorkspaceTab = {
          id,
          kind: 'subagent',
          name: request.name,
          role: request.role,
          duration: request.duration,
          summary: request.summary,
        }
        setTabState((current) => ({ tabs: [...current.tabs, tab], activeId: tab.id }))
        break
      }
      case 'url': {
        const id = nextId.current++
        const tab: WorkspaceTab = {
          id,
          kind: 'url',
          url: request.url ?? 'http://localhost:5173/preview/northstar',
          title: request.title ?? '本地预览窗口',
        }
        setTabState((current) => ({ tabs: [...current.tabs, tab], activeId: tab.id }))
        break
      }
    }
  })

  const openRequest = useCallback((request: WorkspaceRequest): void => {
    handleWorkspaceRequest(request)
  }, [])

  useEffect(() => {
    if (!open || searchOpen || !lineMatch || pendingMatch.current !== lineMatch) return
    pendingMatch.current = null
    const frame = window.requestAnimationFrame(() => {
      const line = panelRef.current?.querySelector<HTMLElement>('[data-search-match]')
      line?.scrollIntoView({ block: 'center', inline: 'nearest' })
      line?.focus({ preventScroll: true })
    })
    return () => window.cancelAnimationFrame(frame)
  }, [lineMatch, open, searchOpen])

  useLayoutEffect(() => {
    if (!open) return
    const tab = document.getElementById(tabElementId(activeId))
    tab?.parentElement?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    const target = focusAfterUpdate.current
    focusAfterUpdate.current = null
    if (target === 'tab') tab?.focus({ preventScroll: true })
    if (target === 'panel') panelRef.current?.focus({ preventScroll: true })
    if (target === 'query') queryRef.current?.focus({ preventScroll: true })
    if (target === 'terminal') panelRef.current?.querySelector<HTMLInputElement>('.right-tabs-terminal input[aria-label="终端命令"]')?.focus({ preventScroll: true })
  }, [open, expanded, activeId, activeTab.kind, tabs.length])

  function updateTab(tab: WorkspaceTab) {
    setTabState((current) => ({
      ...current,
      tabs: current.tabs.map((entry) => entry.id === tab.id ? tab : entry),
    }))
  }

  function openNewTab() {
    const tab: WorkspaceTab = { id: nextId.current++, kind: 'new', query: '' }
    focusAfterUpdate.current = 'query'
    setTabState((current) => ({ tabs: [...current.tabs, tab], activeId: tab.id }))
  }

  function openPicker() {
    focusAfterUpdate.current = 'query'
    setTreeVisible(true)
    updateTab({ id: activeId, kind: 'picker', query: '' })
  }

  function openLauncherTool(tool: LauncherTool) {
    if (tool === 'file') {
      openPicker()
      return
    }
    if (tool === 'changes') {
      openProjectChanges()
      return
    }
    focusAfterUpdate.current = 'panel'
    switch (tool) {
      case 'terminal':
        updateTab(terminalTab(activeId, 'Northstar'))
        break
      case 'side-chat':
        updateTab({
          id: activeId,
          kind: 'side-chat',
          input: '',
          messages: [{ role: 'assistant', text: '这里是独立旁注对话上下文。输入问题即可直接获得针对当前工作区的简短回答。' }],
        })
        break
      case 'url':
        updateTab({
          id: activeId,
          kind: 'url',
          url: 'http://localhost:4173/northstar-preview',
          title: '本地预览窗口',
        })
        break
      case 'page':
        updateTab({ id: activeId, kind: 'page', draft: newPageDraft })
        break
      case 'slides':
        updateTab({ id: activeId, kind: 'slides', deck: sampleDeck })
        break
    }
  }

  function openFile(path: string, match?: WorkspaceMatch) {
    if (currentPath === path && !match) {
      if (open) panelRef.current?.focus({ preventScroll: true })
      else focusAfterUpdate.current = 'panel'
      return
    }
    const id = nextId.current++
    focusAfterUpdate.current = match ? null : 'panel'
    setTabState((current) => {
      const selected = current.tabs.find((tab) => tab.id === current.activeId)
      const replacesPicker = selected?.kind === 'picker' || selected?.kind === 'new'
      const alreadyOpen = current.tabs.find((tab) => tab.kind === 'file' && tab.path === path)
      if (alreadyOpen) {
        let nextTabs = replacesPicker ? current.tabs.filter((tab) => tab.id !== selected.id) : current.tabs
        if (match) {
          nextTabs = nextTabs.map((tab) => tab.id === alreadyOpen.id ? { ...alreadyOpen, source: true, showChanges: false, match } : tab)
        }
        return { tabs: nextTabs, activeId: alreadyOpen.id }
      }
      const tab: WorkspaceTab = {
        id: replacesPicker ? selected.id : id,
        kind: 'file',
        path,
        source: Boolean(match) || !path.endsWith('.md'),
        match,
      }
      const nextTabs = replacesPicker
        ? current.tabs.map((entry) => entry.id === tab.id ? tab : entry)
        : [...current.tabs, tab]
      return { tabs: nextTabs, activeId: tab.id }
    })
  }

  function openSearchMatch(match: WorkspaceMatch) {
    setSearchOpen(false)
    pendingMatch.current = match
    openFile(match.path, match)
  }

  function openTerminal() {
    const existing = tabs.find((tab) => tab.kind === 'terminal')
    if (existing?.id === activeId) {
      if (open) panelRef.current?.querySelector<HTMLInputElement>('.right-tabs-terminal input[aria-label="终端命令"]')?.focus({ preventScroll: true })
      else focusAfterUpdate.current = 'terminal'
      return
    }
    focusAfterUpdate.current = 'terminal'
    if (existing) {
      selectTab(existing.id)
      return
    }
    const terminal = terminalTab(nextId.current++, 'Northstar')
    setTabState((current) => ({ tabs: [...current.tabs, terminal], activeId: terminal.id }))
  }

  function openProjectChanges(preferredPath?: string) {
    const id = nextId.current++
    const desiredPath = changedFilePaths.find((path) => path === preferredPath)
    focusAfterUpdate.current = 'panel'
    setTabState((current) => {
      const launcher = current.tabs.find((tab) => tab.id === current.activeId && tab.kind === 'new')
      const existing = current.tabs.find((tab) => tab.kind === 'changes')
      if (existing) {
        const nextTabs = current.tabs.filter((tab) => tab !== launcher).map((tab) => (
          desiredPath && tab.id === existing.id ? { ...existing, path: desiredPath } : tab
        ))
        return { tabs: nextTabs, activeId: existing.id }
      }
      const tab: WorkspaceTab = { id: launcher?.id ?? id, kind: 'changes', path: desiredPath ?? changedFilePaths[0], diffLayout: 'unified' }
      const nextTabs = launcher ? current.tabs.map((entry) => entry === launcher ? tab : entry) : [...current.tabs, tab]
      return { tabs: nextTabs, activeId: tab.id }
    })
  }

  function closeTab(id: number) {
    const emptyTab: WorkspaceTab = { id: nextId.current++, kind: 'new', query: '' }
    focusAfterUpdate.current = tabs.length === 1 ? 'query' : 'tab'
    setTabState((current) => {
      const index = current.tabs.findIndex((tab) => tab.id === id)
      const nextTabs = current.tabs.filter((tab) => tab.id !== id)
      if (!nextTabs.length) return { tabs: [emptyTab], activeId: emptyTab.id }
      const nextActiveId = current.activeId === id ? nextTabs[Math.min(index, nextTabs.length - 1)].id : current.activeId
      return { tabs: nextTabs, activeId: nextActiveId }
    })
  }

  function selectTab(id: number) {
    setTabState((current) => ({ ...current, activeId: id }))
  }

  function handleTabKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.nativeEvent.isComposing) return
    if (event.key === 'Delete') {
      event.preventDefault()
      closeTab(tabs[index].id)
      return
    }
    let nextIndex: number
    switch (event.key) {
      case 'ArrowLeft': nextIndex = (index - 1 + tabs.length) % tabs.length; break
      case 'ArrowRight': nextIndex = (index + 1) % tabs.length; break
      case 'Home': nextIndex = 0; break
      case 'End': nextIndex = tabs.length - 1; break
      default: return
    }
    event.preventDefault()
    if (nextIndex === index) return
    focusAfterUpdate.current = 'tab'
    selectTab(tabs[nextIndex].id)
  }

  function locateFile(path: string) {
    const folder = path.split('/').slice(0, -1).join('/')
    setTreeVisible(true)
    setFilter('')
    if (folder) setExpandedFolders((current) => current.includes(folder) ? current : [...current, folder])
    if (locateFrameRef.current !== null) window.cancelAnimationFrame(locateFrameRef.current)
    locateFrameRef.current = window.requestAnimationFrame(() => {
      locateFrameRef.current = null
      treeRef.current?.querySelector(`[data-workspace-file="${CSS.escape(path)}"]`)
        ?.scrollIntoView({ block: 'nearest' })
    })
  }

  async function copyText(content: string, success: string) {
    try {
      await navigator.clipboard.writeText(content)
      onAction(success)
    } catch {
      onAction('无法写入剪贴板，请检查浏览器权限。')
    }
  }

  return {
    open,
    expanded,
    onClose,
    onToggleExpanded,
    onAction,
    tabs,
    activeId,
    activeTab,
    currentPath,
    lineMatch,
    searchTerm,
    filter,
    setFilter,
    treeVisible,
    setTreeVisible,
    expandedFolders,
    setExpandedFolders,
    searchOpen,
    setSearchOpen,
    pinnedTools,
    setPinnedTools,
    minWidth,
    maxWidth,
    paneWidth,
    isSplit,
    workspaceRef,
    sidebarRef,
    panelRef,
    queryRef,
    treeRef,
    setTabState,
    updateTab,
    openRequest,
    openNewTab,
    openLauncherTool,
    openFile,
    openSearchMatch,
    openProjectChanges,
    closeTab,
    selectTab,
    handleTabKey,
    locateFile,
    copyText,
    clampWidth,
    setPreferredWidth,
  }
}

export type RightTabsController = ReturnType<typeof useRightTabsController>
