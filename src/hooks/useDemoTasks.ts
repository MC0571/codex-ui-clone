import { useRef, useState } from 'react'
import { taskItems, type TaskDraft, type TaskItem, type TaskSchedule } from '../lib/entries'

export const defaultSchedule: TaskSchedule = { frequency: 'daily', time: '09:00' }

export interface TaskEditorState {
  id: string | null
  draft: TaskDraft
}

export interface TaskRunEntry {
  id: string
  time: string
  outcome: '成功' | '已记录'
  summary: string
}

/**
 * Manages the demo scheduled tasks list, editor modal state, navigation history, and run logs.
 */
export function useDemoTasks() {
  const [items, setItems] = useState(taskItems)
  const [runLogs, setRunLogs] = useState<Record<string, TaskRunEntry[]>>({})
  const [history, setHistory] = useState<{ entries: (string | null)[]; index: number }>({ entries: [null], index: 0 })
  const [editor, setEditor] = useState<TaskEditorState | null>(null)
  const nextId = useRef(1)
  const activeTask = items.find((task) => task.id === history.entries[history.index])

  function visit(id: string) {
    setHistory((current) => {
      if (current.entries[current.index] === id) return current
      return { entries: [...current.entries.slice(0, current.index + 1), id], index: current.index + 1 }
    })
  }

  function stepHistory(direction: -1 | 1) {
    setHistory((current) => ({ ...current, index: Math.min(current.entries.length - 1, Math.max(0, current.index + direction)) }))
  }

  function create(draft: TaskDraft = { title: '', instructions: '', schedule: defaultSchedule }) {
    setEditor({ id: null, draft })
  }

  function edit(task: TaskItem) {
    setEditor({ id: task.id, draft: task })
  }

  function closeEditor() {
    setEditor(null)
  }

  function save(draft: TaskDraft) {
    if (!editor) return
    if (editor.id) {
      setItems((current) => current.map((task) => task.id === editor.id ? { ...task, ...draft } : task))
    } else {
      const id = `demo-${nextId.current++}`
      setItems((current) => [{ ...draft, id, status: 'active' }, ...current])
      visit(id)
    }
    closeEditor()
  }

  function togglePause(id: string) {
    setItems((current) => current.map((task) => {
      if (task.id !== id || task.status === 'done') return task
      return { ...task, status: task.status === 'active' ? 'paused' : 'active' }
    }))
  }

  function runNow(id: string) {
    const task = items.find((t) => t.id === id)
    if (!task) return
    const now = new Date()
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`
    const entry: TaskRunEntry = {
      id: `run-${Date.now()}`,
      time,
      outcome: '成功',
      summary: `已执行「${task.title}」：完成预设检查并生成摘要结果（本地演示）。`,
    }
    setRunLogs((current) => ({ ...current, [id]: [entry, ...(current[id] ?? [])] }))
    visit(id)
  }

  function removeTask(id: string) {
    setItems((current) => current.filter((task) => task.id !== id))
    setHistory((current) => ({
      entries: current.entries.filter((entry) => entry !== id),
      index: 0,
    }))
  }

  return {
    items, runLogs, activeTask, editor, canGoBack: history.index > 0, canGoForward: history.index < history.entries.length - 1,
    visit, stepHistory, create, edit, closeEditor, save, togglePause, runNow, removeTask,
  }
}

export type TaskWorkspace = ReturnType<typeof useDemoTasks>
