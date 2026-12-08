import { useCallback, useMemo, useState } from 'react'
import { initialProjectSections, type Project, type ProjectSection, type Thread } from '../lib/data'

/**
 * Manages collapsible sidebar project sections, section rename, read state, archive, and removal.
 */
export function useSidebarSections({
  threads,
  visibleThreads,
  otherProjects,
  onToggleUnreadThread,
  onArchiveThread,
  onAction,
}: {
  threads: Thread[]
  visibleThreads: Thread[]
  otherProjects: Project[]
  onToggleUnreadThread: (id: string) => void
  onArchiveThread: (id: string) => void
  onAction: (message: string) => void
}) {
  const [sections, setSections] = useState<ProjectSection[]>(initialProjectSections)
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({ 'sec-codex': true })
  const [projectSectionOverrides, setProjectSectionOverrides] = useState<Record<string, string | undefined>>({})
  const [renamingSectionId, setRenamingSectionId] = useState<string | null>(null)
  const [sectionRenameText, setSectionRenameText] = useState('')

  const sectionIdsSet = useMemo(() => new Set(sections.map((s) => s.id)), [sections])

  const getProjectSectionId = useCallback((project: Project) => {
    const raw = project.id in projectSectionOverrides ? projectSectionOverrides[project.id] : project.sectionId
    return raw && sectionIdsSet.has(raw) ? raw : undefined
  }, [projectSectionOverrides, sectionIdsSet])

  const toggleSection = useCallback((sectionId: string, currentlyExpanded: boolean) => {
    setExpandedSections((prev) => ({ ...prev, [sectionId]: !currentlyExpanded }))
  }, [])

  const createSection = useCallback(() => {
    const id = `sec-${Date.now()}`
    const name = '新建分区'
    setSections((prev) => [...prev, { id, name, defaultOpen: true }])
    setExpandedSections((prev) => ({ ...prev, [id]: true }))
    setSectionRenameText(name)
    setRenamingSectionId(id)
    onAction(`已新建分区「${name}」`)
  }, [onAction])

  const startRenameSection = useCallback((section: ProjectSection) => {
    setSectionRenameText(section.name)
    setRenamingSectionId(section.id)
  }, [])

  const commitSectionRename = useCallback((sectionId: string) => {
    const next = sectionRenameText.trim()
    if (next) {
      setSections((prev) => prev.map((sec) => (sec.id === sectionId ? { ...sec, name: next } : sec)))
      onAction(`分区已重命名为「${next}」`)
    }
    setRenamingSectionId(null)
  }, [sectionRenameText, onAction])

  const cancelRenameSection = useCallback(() => {
    setRenamingSectionId(null)
  }, [])

  const markSectionAllRead = useCallback((sectionId: string) => {
    const secProjectIds = new Set(
      otherProjects.filter((p) => getProjectSectionId(p) === sectionId).map((p) => p.id),
    )
    threads.forEach((t) => {
      if (t.projectId && secProjectIds.has(t.projectId) && (t.unread || t.unreadCount)) {
        onToggleUnreadThread(t.id)
      }
    })
    setSections((prev) => prev.map((sec) => (sec.id === sectionId ? { ...sec, unreadDot: false } : sec)))
    onAction('已将该分区对话全部标为已读')
  }, [otherProjects, getProjectSectionId, threads, onToggleUnreadThread, onAction])

  const archiveSectionThreads = useCallback((sectionId: string) => {
    const secProjectIds = new Set(
      otherProjects.filter((p) => getProjectSectionId(p) === sectionId).map((p) => p.id),
    )
    const targetThreads = visibleThreads.filter((t) => t.projectId && secProjectIds.has(t.projectId) && !t.archived)
    targetThreads.forEach((t) => onArchiveThread(t.id))
    onAction(targetThreads.length > 0 ? `已归档分区中的 ${targetThreads.length} 条聊天` : '该分区暂无可归档聊天')
  }, [otherProjects, getProjectSectionId, visibleThreads, onArchiveThread, onAction])

  const removeSection = useCallback((sectionId: string) => {
    const removed = sections.find((s) => s.id === sectionId)
    setProjectSectionOverrides((prev) => {
      const next = { ...prev }
      otherProjects.forEach((p) => {
        if (getProjectSectionId(p) === sectionId) next[p.id] = undefined
      })
      return next
    })
    setSections((prev) => prev.filter((s) => s.id !== sectionId))
    if (removed) onAction(`已移除分区「${removed.name}」`)
  }, [sections, otherProjects, getProjectSectionId, onAction])

  return {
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
  }
}
