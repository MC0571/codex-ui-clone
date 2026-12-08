import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import {
  ArrowRight,
  FileText,
  FolderPlus,
  GitCompareArrows,
  MessageCircle,
  MessageSquarePlus,
  Moon,
  PanelLeft,
  PanelRight,
  Search,
  Settings,
  TerminalSquare,
  User,
  X,
} from 'lucide-react'
import type { Thread } from '../lib/data'
import type { LibraryItem } from '../lib/library-workspace'
import { fileContents } from '../lib/workspace-files'
import { findWorkspaceMatches, type WorkspaceRequest } from '../lib/workspace-search'
import { Modal } from './Modal'
import { HighlightedMatch } from './WorkspaceTextSearch'
import './command-search.css'

const actionIcons = {
  new: MessageSquarePlus,
  search: Search,
  settings: Settings,
  sidebar: PanelLeft,
  tabs: PanelRight,
  changes: GitCompareArrows,
  theme: Moon,
  project: FolderPlus,
  terminal: TerminalSquare,
} as const

export interface CommandAction {
  id: string
  label: string
  hint?: string
  icon: keyof typeof actionIcons
  run: () => void
}

const scopes = [
  { id: 'all', label: '全部' },
  { id: 'chat', label: '聊天' },
  { id: 'actions', label: '操作' },
  { id: 'library', label: '资料空间' },
  { id: 'files', label: '文件', workspace: true },
  { id: 'text', label: '文本', workspace: true },
  { id: 'people', label: '用户' },
] as const

export type CommandScope = (typeof scopes)[number]['id']
export interface CommandRequest { scope: CommandScope; id: number }

type ResultScope = Exclude<CommandScope, 'all'>
interface Result {
  id: string
  label: string
  description?: ReactNode
  hint?: string
  icon: typeof FileText
  activate: () => void
}

interface Group {
  scope: ResultScope
  label: string
  results: Result[]
}

interface CommandPaletteProps {
  request: CommandRequest | null
  onClose: () => void
  actions: CommandAction[]
  threads: Thread[]
  docs: LibraryItem[]
  useWorkspaceFiles?: boolean
  workspaceFiles?: Readonly<Record<string, string>>
  onSelectThread: (id: string) => void
  onSelectDocument: (doc: LibraryItem) => void
  onOpenWorkspace: (request: WorkspaceRequest) => void
}

type CommandContentsProps = Omit<CommandPaletteProps, 'request'> & { initialScope: CommandScope }

export function CommandPalette({ request, ...props }: CommandPaletteProps) {
  return (
    <Modal open={request !== null} onClose={props.onClose} className="command-modal" labelledBy="command-palette-title">
      {request && <CommandContents key={request.id} initialScope={request.scope} {...props} />}
    </Modal>
  )
}

function CommandContents({ initialScope, onClose, actions, threads, docs, useWorkspaceFiles, workspaceFiles, onSelectThread, onSelectDocument, onOpenWorkspace }: CommandContentsProps) {
  const [scope, setScope] = useState(initialScope)
  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listId = useId()
  const term = query.trim().toLocaleLowerCase()
  const matches = (candidate: string) => candidate.toLocaleLowerCase().includes(term)
  const includes = (group: ResultScope) => scope === group || (scope === 'all' && (Boolean(term) || group === 'actions' || group === 'chat' || group === 'library'))
  const resolvedWorkspaceFiles = workspaceFiles ?? (useWorkspaceFiles ? fileContents : undefined)
  const entries = Object.entries(resolvedWorkspaceFiles ?? {})

  const chat: Group = {
    scope: 'chat', label: '聊天', results: includes('chat') ? threads.flatMap((thread) => {
      const matchedMessage = term ? thread.messages.flatMap((message) => message.blocks.flatMap((block) => block.type === 'p' ? [block.text] : block.type === 'ol' ? block.items : block.type === 'code' ? [block.code] : block.type === 'reasoning' ? [block.title, block.detail] : block.files)).find(matches) : undefined
      if (!matches(`${thread.title} ${thread.preview}`) && matchedMessage === undefined) return []
      return [{ id: `chat-${thread.id}`, label: thread.title, description: matchedMessage ?? thread.preview, icon: MessageCircle, activate: () => onSelectThread(thread.id) }]
    }) : [],
  }
  const library: Group = {
    scope: 'library', label: '资料空间', results: includes('library') ? docs
      .filter((doc) => matches(`${doc.title} ${doc.meta}`))
      .map((doc) => ({ id: `library-${doc.id}`, label: doc.title || '未命名资料', description: doc.meta, icon: FileText, activate: () => onSelectDocument(doc) })) : [],
  }
  const commands: Group = {
    scope: 'actions', label: '操作', results: includes('actions') ? actions
      .filter((action) => matches(action.label))
      .map((action) => ({ id: `action-${action.id}`, label: action.label, hint: action.hint, icon: actionIcons[action.icon], activate: action.run })) : [],
  }
  const files: Group = {
    scope: 'files', label: '文件', results: includes('files') ? entries
      .filter(([path]) => matches(path))
      .map(([path]) => ({ id: `file-${path}`, label: path, icon: FileText, activate: () => onOpenWorkspace({ kind: 'file', path }) })) : [],
  }
  const lines: Group = {
    scope: 'text', label: '文本', results: includes('text') ? findWorkspaceMatches(entries, term).map((match) => ({
      id: `text-${match.path}:${match.line}`,
      label: `${match.path} · 第 ${match.line} 行`,
      description: <HighlightedMatch text={match.text} start={match.start} length={match.length} />,
      icon: FileText,
      activate: () => onOpenWorkspace({ kind: 'file', path: match.path, match }),
    })) : [],
  }
  const demoUsers = [
    { id: 'user-demo', name: 'Demo User (@demo_user)', role: '工作区所有者 · Pro 演示账户' },
    { id: 'user-reviewer', name: 'Codex Reviewer (@codex_reviewer)', role: '代码审查协作账号 · PR #412' },
    { id: 'user-design', name: 'Design Systems (@design_sys)', role: '视觉规范核对联系人' },
  ]
  const people: Group = {
    scope: 'people',
    label: '用户',
    results: includes('people')
      ? demoUsers
          .filter((u) => matches(`${u.name} ${u.role}`))
          .map((u) => ({
            id: u.id,
            label: u.name,
            description: u.role,
            icon: User,
            activate: () => onSelectThread('thread-index-design'),
          }))
      : [],
  }
  const groups = (resolvedWorkspaceFiles ? [commands, chat, library, files, lines, people] : [commands, library, chat, people])
    .filter((group) => group.results.length > 0)
    .map((group) => ({ ...group, results: scope === 'all' && group.scope !== 'actions' ? group.results.slice(0, 6) : group.results }))
  const results = groups.flatMap((group) => group.results)
  const activeIndex = Math.min(selectedIndex, results.length - 1)
  const active = results[activeIndex]
  const activeId = active ? `${listId}-option-${activeIndex}` : undefined

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }))
    return () => window.cancelAnimationFrame(frame)
  }, [])

  useEffect(() => {
    if (activeId) document.getElementById(activeId)?.scrollIntoView({ block: 'nearest' })
  }, [activeId, scope, term])

  function setSearch(value: string) {
    setQuery(value)
    setSelectedIndex(0)
  }

  function activate(result: Result) {
    onClose()
    result.activate()
  }

  function handleKeys(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing || (event.key === 'Enter' && event.nativeEvent.keyCode === 229)) return
    if (event.altKey || event.ctrlKey || event.metaKey || !results.length) return
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const change = event.key === 'ArrowDown' ? 1 : -1
      setSelectedIndex((activeIndex + change + results.length) % results.length)
    } else if (event.key === 'Enter' && active) {
      event.preventDefault()
      activate(active)
    }
  }

  const emptyText = scope === 'people' ? '当前演示没有可搜索的用户。'
    : scope === 'text' && !term ? '输入关键词以查找示例文件中的文本。' : '没有匹配的结果。'

  return (
    <section className="command-panel command-search-panel">
      <h2 id="command-palette-title" className="sr-only">命令菜单</h2>
      <div className="command-search">
        <input
          ref={inputRef}
          role="combobox"
          aria-label="搜索 ChatGPT"
          aria-autocomplete="list"
          aria-expanded={results.length > 0}
          aria-controls={listId}
          aria-activedescendant={activeId}
          autoComplete="off"
          type="search"
          value={query}
          placeholder="搜索 ChatGPT"
          onChange={(event) => setSearch(event.currentTarget.value)}
          onKeyDown={handleKeys}
        />
        {query && <button type="button" className="entry-icon-button" aria-label="清空搜索" onClick={() => { setSearch(''); inputRef.current?.focus() }}><X size={15} aria-hidden="true" /></button>}
      </div>
      <div id={listId} className="command-list" role="listbox" aria-label="搜索结果">
        {groups.map((group) => (
          <div key={group.scope} role="group" aria-label={group.label} data-search-group={group.scope}>
            <div className="command-group-label" aria-hidden="true">{group.label}</div>
            {group.results.map((item) => {
              const index = results.indexOf(item)
              const Icon = item.icon
              return (
                <div
                  role="option"
                  aria-selected={index === activeIndex}
                  id={`${listId}-option-${index}`}
                  key={item.id}
                  className={`command-row${index === activeIndex ? ' is-active' : ''}`}
                  onPointerMove={() => setSelectedIndex(index)}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => activate(item)}
                >
                  <Icon size={16} aria-hidden="true" />
                  <span className="command-result-copy"><strong>{item.label}</strong>{item.description && <small>{item.description}</small>}</span>
                  {item.hint && <kbd>{item.hint}</kbd>}
                  <ArrowRight size={14} className="command-arrow" aria-hidden="true" />
                </div>
              )
            })}
          </div>
        ))}
      </div>
      {results.length === 0 ? <p className="command-empty" role="status">{emptyText}</p> : <p className="sr-only" role="status">{results.length} 个可选结果</p>}
      <footer className="command-bottom-bar">
        <div className="command-bottom-bar__scopes" role="tablist" aria-label="搜索范围">
          {scopes
            .filter((item) => !('workspace' in item) || resolvedWorkspaceFiles !== undefined)
            .map(({ id, label }) => {
              const selected = scope === id
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  className={`command-scope-tab${selected ? ' is-selected' : ''}${id === 'library' ? ' is-wide' : ''}`}
                  onClick={() => {
                    setScope(id)
                    setSelectedIndex(0)
                    inputRef.current?.focus()
                  }}
                >
                  {label}
                </button>
              )
            })}
        </div>
        <div className="command-bottom-bar__hints" aria-hidden="true">
          <span><kbd>↑</kbd><kbd>↓</kbd> 选择</span>
          <span><kbd>↵</kbd> 打开</span>
        </div>
      </footer>
    </section>
  )
}
