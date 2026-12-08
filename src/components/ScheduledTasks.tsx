import { useEffect, useId, useRef, useState, type FormEvent, type Ref } from 'react'
import { CalendarCheck, ChevronDown, ChevronRight, Copy, MoreHorizontal, Pause, Pencil, Play, Plus, Search, SlidersHorizontal, Trash2, X } from 'lucide-react'
import { taskSuggestions, type TaskDraft, type TaskSchedule, type TaskStatus } from '../lib/entries'
import { defaultSchedule, type TaskEditorState, type TaskWorkspace } from '../hooks/useDemoTasks'
import { CodexCheckbox, CodexSelect } from './CodexControls'
import { Composer, type ComposerSendPayload } from './Composer'
import { Modal } from './Modal'
import './scheduled-tasks.css'

export { useDemoTasks, type TaskEditorState, type TaskRunEntry, type TaskWorkspace } from '../hooks/useDemoTasks'

const statusLabels: Record<TaskStatus, string> = { active: '已开启', paused: '已暂停', done: '已完成' }
const statuses = ['active', 'paused', 'done'] as const
const weekdays = ['星期一', '星期二', '星期三', '星期四', '星期五', '星期六', '星期日']

function scheduleText(schedule: TaskSchedule) {
  switch (schedule.frequency) {
    case 'daily': return `每天 ${schedule.time}`
    case 'weekdays': return `工作日 ${schedule.time}`
    case 'weekly': return `每周${schedule.weekday.replace(/^星期/, '')} ${schedule.time}`
    case 'custom': return schedule.rule
  }
}

export function ScheduledTasksSidebar({ workspace }: { workspace: TaskWorkspace }) {
  const [included, setIncluded] = useState<TaskStatus[]>([...statuses])
  const [expanded, setExpanded] = useState<readonly TaskStatus[]>(['active', 'done'])
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const searchButton = useRef<HTMLButtonElement>(null)
  const searchInput = useRef<HTMLInputElement>(null)
  const filterPanel = useRef<HTMLDetailsElement>(null)
  const term = query.trim().toLocaleLowerCase()
  const filtered = workspace.items.filter((task) => included.includes(task.status) && (
    `${task.title} ${task.instructions} ${scheduleText(task.schedule)}`.toLocaleLowerCase().includes(term)
  ))

  useEffect(() => {
    if (searchOpen) searchInput.current?.focus()
  }, [searchOpen])

  useEffect(() => {
    const closeOutside = (event: PointerEvent) => {
      const panel = filterPanel.current
      if (panel?.open && event.target instanceof Node && !panel.contains(event.target)) panel.open = false
    }
    document.addEventListener('pointerdown', closeOutside)
    return () => document.removeEventListener('pointerdown', closeOutside)
  }, [])

  function closeSearch() {
    setQuery('')
    setSearchOpen(false)
    searchButton.current?.focus()
  }

  return (
    <aside className="entry-sidebar scheduled-sidebar" aria-label="定时任务列表">
      <header className="scheduled-sidebar__header">
        <h2>定时任务</h2>
        <div className="scheduled-sidebar__tools">
          <details className="scheduled-filter" ref={filterPanel} onBlur={(event) => {
            if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false
          }} onKeyDown={(event) => {
            if (event.key !== 'Escape' || !event.currentTarget.open) return
            event.preventDefault()
            event.currentTarget.open = false
            event.currentTarget.querySelector('summary')?.focus()
          }}>
            <summary className="entry-icon-button" aria-label="筛选任务" title="筛选任务"><SlidersHorizontal size={17} aria-hidden="true" /></summary>
            <fieldset>
              <legend>显示任务状态</legend>
              {statuses.map((status) => (
                <CodexCheckbox
                  key={status}
                  checked={included.includes(status)}
                  label={statusLabels[status]}
                  onChange={(checked) => {
                    setIncluded((current) => checked ? [...current, status] : current.filter((item) => item !== status))
                  }}
                />
              ))}
            </fieldset>
          </details>
          <button type="button" className="entry-icon-button" ref={searchButton} aria-label="搜索定时任务" title="搜索任务" aria-expanded={searchOpen} aria-controls="scheduled-task-search" onClick={() => searchOpen ? closeSearch() : setSearchOpen(true)}>
            <Search size={17} aria-hidden="true" />
          </button>
        </div>
      </header>
      <button type="button" className="scheduled-new-task" onClick={() => workspace.create()}><Plus size={16} aria-hidden="true" /> 新建任务</button>
      <div id="scheduled-task-search" className="scheduled-sidebar__search" hidden={!searchOpen}>
        <input
          type="search"
          aria-label="搜索定时任务"
          placeholder="搜索名称或说明"
          value={query}
          ref={searchInput}
          onChange={(event) => {
            setQuery(event.currentTarget.value)
            if (event.currentTarget.value.trim()) setExpanded(statuses)
          }}
          onKeyDown={(event) => {
            if (event.key !== 'Escape' || event.nativeEvent.isComposing) return
            event.preventDefault()
            closeSearch()
          }}
        />
      </div>
      <div className="scheduled-sidebar__list">
        {statuses.filter((status) => included.includes(status)).map((status) => {
          const rows = filtered.filter((task) => task.status === status)
          const isExpanded = expanded.includes(status)
          if (term && !rows.length) return null
          return (
            <section key={status}>
              <h3>
                <button className="scheduled-group" type="button" aria-expanded={isExpanded} aria-controls={`scheduled-group-${status}`} onClick={() => {
                  setExpanded((current) => isExpanded ? current.filter((item) => item !== status) : [...current, status])
                }}>
                  <ChevronRight size={15} aria-hidden="true" /> {statusLabels[status]}
                  <span className="scheduled-group__count" aria-hidden="true">{rows.length}</span>
                </button>
              </h3>
              <div id={`scheduled-group-${status}`} hidden={!isExpanded}>
                {rows.map((task) => (
                  <div className="scheduled-task-row-wrap" key={task.id}>
                    <button type="button" className="scheduled-task-row" aria-current={workspace.activeTask?.id === task.id ? 'true' : undefined} onClick={() => workspace.visit(task.id)}>
                      <span>{task.title}</span>
                      <small>{scheduleText(task.schedule)}</small>
                    </button>
                    <details className="scheduled-row-menu">
                      <summary aria-label={`任务 ${task.title} 操作`} onClick={(e) => e.stopPropagation()}><MoreHorizontal size={14} /></summary>
                      <div className="codex-floating-menu scheduled-row-popover" role="menu">
                        <button type="button" role="menuitem" className="codex-floating-menu__item" onClick={() => workspace.runNow(task.id)}>
                          <Play size={13} /><span>立即运行</span>
                        </button>
                        {task.status !== 'done' && (
                          <button type="button" role="menuitem" className="codex-floating-menu__item" onClick={() => workspace.togglePause(task.id)}>
                            {task.status === 'paused' ? <Play size={13} /> : <Pause size={13} />}
                            <span>{task.status === 'paused' ? '恢复任务' : '暂停任务'}</span>
                          </button>
                        )}
                        <button type="button" role="menuitem" className="codex-floating-menu__item" onClick={() => workspace.edit(task)}>
                          <Pencil size={13} /><span>编辑任务</span>
                        </button>
                        <button type="button" role="menuitem" className="codex-floating-menu__item" onClick={() => navigator.clipboard?.writeText(`${window.location.origin}/#task=${task.id}`).catch(() => {})}>
                          <Copy size={13} /><span>复制任务链接</span>
                        </button>
                        <div className="codex-floating-menu__sep" />
                        <button type="button" role="menuitem" className="codex-floating-menu__item is-danger" onClick={() => workspace.removeTask(task.id)}>
                          <Trash2 size={13} /><span>删除任务</span>
                        </button>
                      </div>
                    </details>
                  </div>
                ))}
                {!rows.length && <p className="scheduled-sidebar__empty">此分组暂无任务。</p>}
              </div>
            </section>
          )
        })}
        {included.length === 0 && <p className="scheduled-sidebar__empty" role="status">已隐藏所有分组。</p>}
        {included.length > 0 && term && filtered.length === 0 && <p className="scheduled-sidebar__empty" role="status">没有匹配的任务。</p>}
      </div>
    </aside>
  )
}

interface TaskFollowUpMessage {
  id: string
  role: 'user' | 'assistant'
  text: string
  time: string
}

export function ScheduledTasksPage({ workspace }: { workspace: TaskWorkspace }) {
  const { activeTask, editor } = workspace
  const titleRef = useRef<HTMLHeadingElement>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const activeId = activeTask?.id
  const [followUps, setFollowUps] = useState<Record<string, TaskFollowUpMessage[]>>({})

  useEffect(() => {
    if (activeId) titleRef.current?.focus({ preventScroll: true })
  }, [activeId])

  useEffect(() => {
    if (editor) formRef.current?.querySelector<HTMLElement>('[data-task-initial-focus]')?.focus()
  }, [editor])

  function handleFollowUp(taskId: string, taskTitle: string, payload?: ComposerSendPayload) {
    const text = payload?.text.trim()
    if (!text) return
    const now = new Date()
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`
    const stamp = Date.now()
    const userMsg: TaskFollowUpMessage = { id: `fu-u-${stamp}`, role: 'user', text, time }
    const assistantMsg: TaskFollowUpMessage = {
      id: `fu-a-${stamp}`,
      role: 'assistant',
      text: `已根据你的补充说明更新「${taskTitle}」执行上下文（${payload?.model ?? 'gpt-6.2-sol-max'} · ${payload?.effort ?? 'max'}）：本次演示回复已记录在当前任务对话流中。`,
      time,
    }
    setFollowUps((prev) => ({
      ...prev,
      [taskId]: [...(prev[taskId] ?? []), userMsg, assistantMsg],
    }))
    if (/运行|执行|run/i.test(text)) {
      workspace.runNow(taskId)
    }
  }

  return (
    <main className="main-panel scheduled-page">
      <div className="scheduled-page__body">
        {activeTask ? (
          <article className="scheduled-detail scheduled-detail--thread">
            <header className="scheduled-detail__topbar">
              <div className="scheduled-detail__title-group">
                <h1 ref={titleRef} tabIndex={-1}>{activeTask.title}</h1>
                <span className="scheduled-status" data-status={activeTask.status} role="status">{statusLabels[activeTask.status]}</span>
                <small className="scheduled-detail__schedule">{scheduleText(activeTask.schedule)}</small>
              </div>
              <div className="scheduled-detail__actions">
                <button type="button" className="settings-secondary-button" onClick={() => workspace.runNow(activeTask.id)}>
                  <Play size={14} aria-hidden="true" /> 立即运行
                </button>
                <button type="button" className="settings-secondary-button" onClick={() => workspace.edit(activeTask)}>
                  <Pencil size={14} aria-hidden="true" /> 编辑任务
                </button>
                {activeTask.status !== 'done' && (
                  <button type="button" className="settings-secondary-button" onClick={() => workspace.togglePause(activeTask.id)}>
                    {activeTask.status === 'paused' ? <><Play size={14} aria-hidden="true" /> 恢复任务</> : <><Pause size={14} aria-hidden="true" /> 暂停任务</>}
                  </button>
                )}
                <button type="button" className="settings-secondary-button is-danger" onClick={() => workspace.removeTask(activeTask.id)}>
                  <Trash2 size={14} aria-hidden="true" /> 删除任务
                </button>
              </div>
            </header>
            <div className="scheduled-detail__scroll">
              <div className="scheduled-detail__column" aria-label="执行对话与日志">
                <div className="scheduled-thread-prompt">
                  <p>{activeTask.instructions}</p>
                  <small>定时计划 · {scheduleText(activeTask.schedule)}</small>
                </div>
                {(workspace.runLogs[activeTask.id] ?? [
                  { id: 'default-run', time: '09:00:00', outcome: '已记录' as const, summary: `最近一次按计划「${scheduleText(activeTask.schedule)}」运行完成，未发现阻塞项。` },
                ]).map((entry) => (
                  <div key={entry.id} className="scheduled-thread-message">
                    <div className="scheduled-thread-message__meta">
                      <strong>{entry.outcome}</strong>
                      <small>{entry.time}</small>
                    </div>
                    <p>{entry.summary}</p>
                  </div>
                ))}
                {(followUps[activeTask.id] ?? []).map((msg) => (
                  msg.role === 'user' ? (
                    <div key={msg.id} className="scheduled-thread-prompt">
                      <p>{msg.text}</p>
                      <small>{msg.time}</small>
                    </div>
                  ) : (
                    <div key={msg.id} className="scheduled-thread-message">
                      <div className="scheduled-thread-message__meta">
                        <strong>助手</strong>
                        <small>{msg.time}</small>
                      </div>
                      <p>{msg.text}</p>
                    </div>
                  )
                ))}
              </div>
            </div>
            <div className="scheduled-detail__composer">
              <Composer
                key={activeTask.id}
                variant="thread"
                onSend={(payload) => handleFollowUp(activeTask.id, activeTask.title, payload)}
              />
            </div>
          </article>
        ) : (
          <div className="scheduled-page__overview-scroll">
            <section className="scheduled-templates" aria-labelledby="scheduled-page-title">
              <header className="scheduled-templates__hero">
                <span className="scheduled-templates__hero-icon" aria-hidden="true">
                  <CalendarCheck size={34} strokeWidth={1.5} />
                </span>
                <h1 id="scheduled-page-title">安排任务</h1>
                <p>ChatGPT 可以帮你处理持续性任务，让你不必亲自动手。</p>
              </header>
              <div className="scheduled-templates__grid">
                {taskSuggestions.slice(0, 6).map((item, index) => (
                  <button type="button" key={`${item.title}-${index}`} className="scheduled-template" onClick={() => workspace.create({ title: item.title, instructions: item.description, schedule: item.schedule ?? defaultSchedule })}>
                    <span className="scheduled-template__icon" aria-hidden="true">{item.icon}</span>
                    <span><strong>{item.title}</strong><small>{item.description}</small></span>
                  </button>
                ))}
              </div>
            </section>
          </div>
        )}
      </div>
      <Modal open={editor !== null} onClose={workspace.closeEditor} className="scheduled-editor-modal" labelledBy="scheduled-editor-title">
        {editor && <TaskEditor key={editor.id ?? 'new'} editor={editor} formRef={formRef} onCancel={workspace.closeEditor} onSave={workspace.save} />}
      </Modal>
    </main>
  )
}

function TaskEditor({ editor, formRef, onCancel, onSave }: {
  editor: TaskEditorState
  formRef: Ref<HTMLFormElement>
  onCancel: () => void
  onSave: (draft: TaskDraft) => void
}) {
  const { draft } = editor
  const isEdit = editor.id !== null
  const prefix = useId()
  const [title, setTitle] = useState(draft.title)
  const [instructions, setInstructions] = useState(draft.instructions)
  const [frequency, setFrequency] = useState(draft.schedule.frequency)
  const [time, setTime] = useState(draft.schedule.frequency === 'custom' ? '09:00' : draft.schedule.time)
  const [weekday, setWeekday] = useState(draft.schedule.frequency === 'weekly' ? draft.schedule.weekday : weekdays[0])
  const [rule, setRule] = useState(draft.schedule.frequency === 'custom' ? draft.schedule.rule : '')
  const ready = Boolean(instructions.trim() && (!isEdit || title.trim()) && (frequency === 'custom' ? rule.trim() : time))

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!ready) return
    const schedule: TaskSchedule = frequency === 'custom' ? { frequency, rule: rule.trim() }
      : frequency === 'weekly' ? { frequency, weekday, time } : { frequency, time }
    const text = instructions.trim()
    onSave({ title: title.trim() || text.split('\n')[0].slice(0, 36), instructions: text, schedule })
  }

  return (
    <form ref={formRef} className="scheduled-editor" aria-labelledby="scheduled-editor-title" onSubmit={submit}>
      <header>
        <h1 id="scheduled-editor-title">{isEdit ? '编辑任务' : '设置定时任务'}</h1>
        <button type="button" className="entry-icon-button scheduled-editor__close" aria-label="关闭对话框" onClick={onCancel}><X size={17} aria-hidden="true" /></button>
      </header>
      <div className="scheduled-editor__field">
        <label htmlFor={`${prefix}-instructions`} className="sr-only">任务说明</label>
        <textarea
          id={`${prefix}-instructions`}
          required
          autoFocus={!isEdit}
          data-task-initial-focus={!isEdit ? '' : undefined}
          placeholder="说明..."
          value={instructions}
          onChange={(event) => setInstructions(event.currentTarget.value)}
        />
      </div>
      <div className="scheduled-editor__group">
        <div className="scheduled-editor__row">
          <label htmlFor={`${prefix}-frequency`}>重复</label>
          <CodexSelect
            id={`${prefix}-frequency`}
            ariaLabel="重复"
            variant="ghost"
            align="end"
            value={frequency}
            onChange={(next) => setFrequency(next as TaskSchedule['frequency'])}
            options={[
              { value: 'daily', label: '每天' },
              { value: 'weekdays', label: '工作日' },
              { value: 'weekly', label: '每周' },
              { value: 'custom', label: '自定义' },
            ]}
          />
        </div>
        {frequency === 'weekly' && (
          <div className="scheduled-editor__row">
            <label htmlFor={`${prefix}-weekday`}>星期几</label>
            <CodexSelect
              id={`${prefix}-weekday`}
              ariaLabel="星期几"
              variant="ghost"
              align="end"
              value={weekday}
              onChange={setWeekday}
              options={weekdays.map((day) => ({ value: day, label: day }))}
            />
          </div>
        )}
        {frequency === 'custom' ? (
          <div className="scheduled-editor__row">
            <label htmlFor={`${prefix}-rule`}>自定义计划</label>
            <input
              id={`${prefix}-rule`}
              className="scheduled-editor__row-input"
              required
              placeholder="例如：每月 1 日 09:00"
              value={rule}
              onChange={(event) => setRule(event.currentTarget.value)}
            />
          </div>
        ) : (
          <div className="scheduled-editor__row">
            <label htmlFor={`${prefix}-time`}>时间</label>
            <input
              id={`${prefix}-time`}
              className="scheduled-editor__row-input"
              type="time"
              required
              value={time}
              onChange={(event) => setTime(event.currentTarget.value)}
            />
          </div>
        )}
      </div>
      <details className="scheduled-editor__advanced" open={isEdit}>
        <summary>高级 <ChevronDown size={14} aria-hidden="true" /></summary>
        <div className="scheduled-editor__field scheduled-editor__advanced-body">
          <label htmlFor={`${prefix}-title`}>名称 {isEdit ? <span aria-hidden="true">*</span> : <small>（可选）</small>}</label>
          <input
            id={`${prefix}-title`}
            className="scheduled-editor__text-input"
            value={title}
            maxLength={100}
            required={isEdit}
            autoFocus={isEdit}
            data-task-initial-focus={isEdit ? '' : undefined}
            placeholder="默认使用说明首行"
            onChange={(event) => setTitle(event.currentTarget.value)}
          />
        </div>
      </details>
      <footer>
        <button type="button" className="scheduled-editor__btn scheduled-editor__btn--cancel" onClick={onCancel}>取消</button>
        <button type="submit" className="scheduled-editor__btn scheduled-editor__btn--submit" disabled={!ready}>{isEdit ? '保存' : '创建'}</button>
      </footer>
    </form>
  )
}
