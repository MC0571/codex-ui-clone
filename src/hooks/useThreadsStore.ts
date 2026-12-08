import { useCallback, useMemo, useRef, useState } from 'react'
import type {
  AccessLevel,
  ComposerSendPayload,
  ExecutionMode,
  ReasoningEffort,
} from '../components/Composer'
import { initialProjects, initialThreads, type Message, type Project, type Thread } from '../lib/data'
import { useSafeTimeout } from './useSafeTimeout'

export interface UseThreadsStoreOptions {
  isHomeView: boolean
  composerModel: string
  composerEffort: ReasoningEffort
  composerMode: ExecutionMode
  composerAccess: AccessLevel
  onRecordVisit?: (fromThreadId: string | null) => void
  onClearNavigation?: () => void
  onShowThread?: (options?: { keepDraft?: boolean }) => void
  onShowHome?: (options?: { keepDraft?: boolean }) => void
  onClearDraft?: () => void
  onToast: (message: string) => void
}

/**
 * Manages threads, projects, active selection, message sending, and demo assistant replies.
 */
export function useThreadsStore({
  isHomeView,
  composerModel,
  composerEffort,
  composerMode,
  composerAccess,
  onRecordVisit,
  onClearNavigation,
  onShowThread,
  onShowHome,
  onClearDraft,
  onToast,
}: UseThreadsStoreOptions) {
  const [threads, setThreads] = useState<Thread[]>(initialThreads)
  const [projects, setProjects] = useState<Project[]>(initialProjects)
  const [activeThreadId, setActiveThreadId] = useState<string | null>('thread-index-design')
  const [activeProjectId, setActiveProjectId] = useState('northstar')
  const [generating, setGenerating] = useState(false)

  const threadsRef = useRef(threads)
  threadsRef.current = threads
  const projectsRef = useRef(projects)
  projectsRef.current = projects
  const activeThreadIdRef = useRef(activeThreadId)
  activeThreadIdRef.current = activeThreadId

  const replyTimerRef = useRef<number | null>(null)
  const replyTimeouts = useSafeTimeout()

  const archivedThreads = useMemo(
    () => threads.filter((thread) => thread.archived),
    [threads],
  )
  const archivedCount = archivedThreads.length

  const activeThread = useMemo(
    () => threads.find((thread) => thread.id === activeThreadId) ?? null,
    [threads, activeThreadId],
  )

  const submittedMessages = useMemo(
    () => threads.reduce((count, thread) => count + thread.messages.filter((message) => message.role === 'user').length, 0),
    [threads],
  )

  const activeProject = useMemo(
    () => projects.find((project) => project.id === activeProjectId) ?? projects[0],
    [projects, activeProjectId],
  )

  const selectThread = useCallback((id: string) => {
    if (!id) return
    const currentId = activeThreadIdRef.current
    if (currentId && currentId !== id) {
      onRecordVisit?.(currentId)
    }
    const thread = threadsRef.current.find((item) => item.id === id)
    if (thread?.projectId) setActiveProjectId(thread.projectId)
    setThreads((current) =>
      current.map((item) =>
        item.id === id && (item.unread || item.unreadCount)
          ? { ...item, unread: false, unreadCount: undefined }
          : item,
      ),
    )
    setActiveThreadId(id)
    onShowThread?.()
  }, [onRecordVisit, onShowThread])

  const jumpToThread = useCallback((id: string) => {
    if (!id) return
    setActiveThreadId(id)
    onShowThread?.()
  }, [onShowThread])

  const newChat = useCallback((projectId?: string) => {
    if (projectId) setActiveProjectId(projectId)
    if (activeThreadIdRef.current) {
      onRecordVisit?.(activeThreadIdRef.current)
    }
    setActiveThreadId(null)
    setGenerating(false)
    replyTimeouts.clear(replyTimerRef.current)
    replyTimerRef.current = null
    onShowHome?.()
  }, [onRecordVisit, onShowHome, replyTimeouts])

  const renameThread = useCallback((id: string, title: string) => {
    setThreads((current) => current.map((t) => (t.id === id ? { ...t, title } : t)))
    onToast(`已重命名对话为「${title}」`)
  }, [onToast])

  const togglePinThread = useCallback((id: string) => {
    const target = threadsRef.current.find((t) => t.id === id)
    if (!target) return
    const nextPinned = !target.pinned
    setThreads((current) =>
      current.map((t) => (t.id === id ? { ...t, pinned: nextPinned } : t)),
    )
    onToast(nextPinned ? `已置顶「${target.title}」` : `已取消置顶「${target.title}」`)
  }, [onToast])

  const toggleUnreadThread = useCallback((id: string) => {
    setThreads((current) =>
      current.map((t) => {
        if (t.id !== id) return t
        const nextUnread = !(t.unread || Boolean(t.unreadCount))
        return { ...t, unread: nextUnread, unreadCount: nextUnread ? 1 : undefined }
      }),
    )
  }, [])

  const archiveThread = useCallback((id: string) => {
    const target = threadsRef.current.find((t) => t.id === id)
    const nextArchived = !target?.archived
    setThreads((current) =>
      current.map((t) => (t.id === id ? { ...t, archived: nextArchived } : t)),
    )
    if (activeThreadIdRef.current === id) {
      const fallback = threadsRef.current.find((t) => t.id !== id && !t.archived)
      if (fallback) {
        setActiveThreadId(fallback.id)
      } else {
        setActiveThreadId(null)
        onShowHome?.({ keepDraft: true })
      }
    }
    onToast(nextArchived ? `已归档「${target?.title ?? '对话'}」` : `已恢复「${target?.title ?? '对话'}」`)
  }, [onShowHome, onToast])

  const deleteThread = useCallback((id: string) => {
    const target = threadsRef.current.find((t) => t.id === id)
    setThreads((current) => current.filter((t) => t.id !== id))
    if (activeThreadIdRef.current === id) {
      const fallback = threadsRef.current.find((t) => t.id !== id && !t.archived)
      if (fallback) {
        setActiveThreadId(fallback.id)
      } else {
        setActiveThreadId(null)
        onShowHome?.({ keepDraft: true })
      }
    }
    onToast(`已删除「${target?.title ?? '对话'}」`)
  }, [onShowHome, onToast])

  const renameProject = useCallback((id: string, name: string) => {
    setProjects((current) => current.map((p) => (p.id === id ? { ...p, name } : p)))
    onToast(`项目已重命名为「${name}」`)
  }, [onToast])

  const forkFromMessage = useCallback((messageId: string) => {
    const currentThread = activeThread
    if (!currentThread) return
    const idx = currentThread.messages.findIndex((m) => m.id === messageId)
    const slice = idx >= 0 ? currentThread.messages.slice(0, idx + 1) : currentThread.messages
    const branchThread: Thread = {
      id: `thread-branch-${Date.now()}`,
      title: `${currentThread.title} · 分支`,
      projectId: currentThread.projectId ?? activeProjectId,
      preview: currentThread.preview,
      messages: slice.map((m) => ({ ...m })),
      updatedAt: '刚刚',
      kind: 'chat',
      category: currentThread.category ?? 'other',
      connection: currentThread.connection,
    }
    setThreads((current) => [branchThread, ...current])
    if (branchThread.projectId) {
      setProjects((current) =>
        current.map((p) => (p.id === branchThread.projectId ? { ...p, threadIds: [branchThread.id, ...p.threadIds] } : p)),
      )
    }
    setActiveThreadId(branchThread.id)
    onShowThread?.({ keepDraft: true })
    onToast(`已创建分支对话「${branchThread.title}」`)
  }, [activeThread, activeProjectId, onShowThread, onToast])

  const updateMessageFeedback = useCallback((messageId: string, feedback: 'up' | 'down' | null) => {
    const currentThread = activeThread
    if (!currentThread) return
    setThreads((current) =>
      current.map((t) =>
        t.id === currentThread.id
          ? {
              ...t,
              messages: t.messages.map((m) => (m.id === messageId ? { ...m, feedback } : m)),
            }
          : t,
      ),
    )
    if (feedback === 'up') onToast('感谢认可，已记录正面反馈')
    else if (feedback === 'down') onToast('已记录待改进反馈')
  }, [activeThread, onToast])

  const stopGenerating = useCallback(() => {
    replyTimeouts.clear(replyTimerRef.current)
    replyTimerRef.current = null
    setGenerating(false)
    onToast('已停止生成')
  }, [replyTimeouts, onToast])

  const sendMessage = useCallback((payload?: ComposerSendPayload) => {
    const text = payload?.text?.trim() ?? ''
    const attachmentNames = payload?.attachments?.map((a) => a.name) ?? []
    if (!text && attachmentNames.length === 0) return

    const displayPrompt = text || `分析已附加的文件：${attachmentNames.join('、')}`
    onClearDraft?.()
    setGenerating(true)

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      blocks: [{ type: 'p', text: displayPrompt }],
      attachments: attachmentNames.length ? attachmentNames : undefined,
      time: '刚刚',
    }

    const usedModel = payload?.model ?? composerModel
    const usedEffort = payload?.effort ?? composerEffort
    const usedMode = payload?.executionMode ?? composerMode
    const usedAccess = payload?.accessLevel ?? composerAccess

    let targetThreadId = activeThread?.id ?? ''

    if (isHomeView || !activeThread) {
      const newThread: Thread = {
        id: `thread-${Date.now()}`,
        title: displayPrompt.slice(0, 22),
        projectId: activeProjectId,
        preview: displayPrompt,
        messages: [userMessage],
        updatedAt: '刚刚',
        kind: usedMode === 'cloud' ? 'cloud' : 'folder',
        category: 'other',
        connection: usedMode === 'worktree' ? 'Git Worktree' : 'Local Workspace',
      }
      targetThreadId = newThread.id
      setThreads((current) => [newThread, ...current])
      setProjects((current) =>
        current.map((project) =>
          project.id === activeProjectId ? { ...project, threadIds: [newThread.id, ...project.threadIds] } : project,
        ),
      )
      setActiveThreadId(newThread.id)
      onShowThread?.({ keepDraft: true })
    } else {
      targetThreadId = activeThread.id
      setThreads((current) =>
        current.map((thread) =>
          thread.id === targetThreadId
            ? { ...thread, messages: [...thread.messages, userMessage], preview: displayPrompt, updatedAt: '刚刚' }
            : thread,
        ),
      )
    }

    replyTimeouts.clear(replyTimerRef.current)
    const effortLabel = usedEffort === 'max' ? '极高' : usedEffort === 'high' ? '高' : usedEffort === 'medium' ? '中' : '低'

    replyTimerRef.current = replyTimeouts.set(() => {
      replyTimerRef.current = null
      const reply: Message = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        time: '刚刚',
        blocks: [
          {
            type: 'reasoning',
            title: `已完成分析 · ${usedModel}（推理深度：${effortLabel}）`,
            detail: `执行环境：${usedMode} · 权限：${usedAccess}${attachmentNames.length ? ` · 附带上下文 ${attachmentNames.length} 项` : ''}`,
          },
          {
            type: 'p',
            text: `我已收到你的请求「${displayPrompt.slice(0, 48)}${displayPrompt.length > 48 ? '…' : ''}」。下面先对齐现有组件状态与视觉边界，再给出最小可验证的实现步骤。`,
          },
          {
            type: 'ol',
            items: [
              '核对顶栏标签、中性灰度表面与深色模式容器变量，保证亮暗双主题一致性。',
              '连接真实的本地演示状态管理（重命名、置顶、归档、筛选与右侧来源面板），消除空响应按键。',
              '运行 TypeScript 与 Vite 构建检查，并通过浏览器实机点击确认交互完整。',
            ],
          },
          {
            type: 'files',
            files: attachmentNames.length ? attachmentNames : ['src/main.ts', 'src/theme.css'],
          },
        ],
      }
      setThreads((current) =>
        current.map((thread) =>
          thread.id === targetThreadId
            ? { ...thread, messages: [...thread.messages, reply], updatedAt: '刚刚' }
            : thread,
        ),
      )
      setGenerating(false)
    }, 850)
  }, [
    activeThread,
    activeProjectId,
    isHomeView,
    composerModel,
    composerEffort,
    composerMode,
    composerAccess,
    replyTimeouts,
    onClearDraft,
    onShowThread,
  ])

  const createProject = useCallback((name: string) => {
    const id = `project-${Date.now()}`
    setProjects((current) => [...current, { id, name, threadIds: [] }])
    setActiveProjectId(id)
    setActiveThreadId(null)
    onShowHome?.({ keepDraft: true })
    onToast(`已创建项目「${name}」`)
  }, [onShowHome, onToast])

  const selectProject = useCallback((id: string) => {
    setActiveProjectId(id)
    const picked = projectsRef.current.find((p) => p.id === id)
    onToast(`当前构建项目：${picked?.name ?? id}`)
  }, [onToast])

  const openProject = useCallback((id: string) => {
    setActiveProjectId(id)
    setActiveThreadId(null)
    onShowHome?.()
  }, [onShowHome])

  const clearActiveThread = useCallback(() => {
    setActiveThreadId(null)
  }, [])

  const restoreThread = useCallback((id: string) => {
    archiveThread(id)
  }, [archiveThread])

  const restoreAllArchived = useCallback(() => {
    setThreads((current) => current.map((t) => ({ ...t, archived: false })))
  }, [])

  const resetChats = useCallback(() => {
    replyTimeouts.clear(replyTimerRef.current)
    replyTimerRef.current = null
    setGenerating(false)
    setThreads(initialThreads)
    setActiveThreadId('thread-index-design')
    onClearNavigation?.()
    onShowThread?.({ keepDraft: true })
  }, [replyTimeouts, onClearNavigation, onShowThread])

  const resetSessionState = useCallback(() => {
    replyTimeouts.clear(replyTimerRef.current)
    replyTimerRef.current = null
    setGenerating(false)
    setThreads(initialThreads)
    setProjects(initialProjects)
    setActiveThreadId('thread-index-design')
    setActiveProjectId(initialProjects[0]?.id ?? 'northstar')
    onClearNavigation?.()
    onShowThread?.({ keepDraft: true })
  }, [replyTimeouts, onClearNavigation, onShowThread])

  return {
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
  }
}
