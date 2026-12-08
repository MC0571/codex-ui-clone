import { useRef, useState, type KeyboardEvent } from 'react'
import { Pencil, Search, Trash2 } from 'lucide-react'
import { formatShortcut, getShortcutKey, readShortcutKey, sameShortcut, shortcuts, type ShortcutId, type ShortcutOverrides } from '../lib/shortcuts'
import { CodexCheckbox } from './CodexControls'
import './settings/settings-overrides.css'

const desktopShortcuts = [
  { label: '新建临时聊天', category: '聊天', key: 'Meta+Shift+N' },
  { label: '复制为 Markdown', category: '聊天', key: null },
  { label: '重命名聊天', category: '聊天', key: 'Meta+Alt+R' },
  { label: '归档聊天', category: '聊天', key: null },
  { label: '聚焦浏览器地址栏', category: '浏览器', key: 'Meta+L' },
  { label: '浏览器返回', category: '浏览器', key: 'Meta+ArrowLeft' },
  { label: '打开终端', category: '编程', key: 'Control+`' },
  { label: '搜索文件…', category: '编程', key: 'Meta+P' },
] as const

const categories = ['全部', '聊天', '导航', '浏览器', '编程', '其他'] as const

interface ShortcutSettingsProps {
  overrides: ShortcutOverrides
  onChange: (overrides: ShortcutOverrides) => void
}

export function ShortcutSettings({ overrides, onChange }: ShortcutSettingsProps) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<(typeof categories)[number]>('全部')
  const [keySearch, setKeySearch] = useState(false)
  const [searchedKey, setSearchedKey] = useState<string | null>(null)
  const [recording, setRecording] = useState<ShortcutId | null>(null)
  const [feedback, setFeedback] = useState('')
  const [conflict, setConflict] = useState(false)
  const searchRef = useRef<HTMLInputElement>(null)
  const term = query.trim().toLocaleLowerCase()

  function matches(item: { label: string; category: string; description?: string }, key: string | null) {
    if (category !== '全部' && item.category !== category) return false
    if (keySearch) return !searchedKey || sameShortcut(key, searchedKey)
    return `${item.label} ${item.description ?? ''} ${key ? formatShortcut(key) : ''}`.toLocaleLowerCase().includes(term)
  }

  const visible = shortcuts.filter((item) => matches(item, getShortcutKey(item, overrides)))
  const references = desktopShortcuts.filter((item) => matches(item, item.key))

  function closeRecorder(id: ShortcutId) {
    setRecording(null)
    setConflict(false)
    window.requestAnimationFrame(() => {
      const target = document.getElementById(`edit-shortcut-${id}`) ?? searchRef.current
      target?.focus({ preventScroll: true })
    })
  }

  function applyBinding(id: ShortcutId, key: string | null, action: 'change' | 'clear' | 'restore') {
    const existing = shortcuts.find((item) => item.id !== id && sameShortcut(getShortcutKey(item, overrides), key))
    if (existing) {
      setConflict(recording === id)
      setFeedback(`该组合已用于「${existing.label}」。`)
      return
    }

    const next = { ...overrides, [id]: key }
    if (action === 'restore') delete next[id]
    onChange(next)
    if (recording === id || action !== 'change') closeRecorder(id)
    const label = shortcuts.find((item) => item.id === id)?.label
    setFeedback(key ? `「${label}」已设为 ${formatShortcut(key).replace(/ \+ /g, '')}。` : `已清除「${label}」的快捷键。`)
  }

  function recordKey(event: KeyboardEvent<HTMLInputElement>, id: ShortcutId) {
    if (event.nativeEvent.isComposing || event.repeat) return
    if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      setFeedback('')
      closeRecorder(id)
      return
    }
    const key = readShortcutKey(event.nativeEvent)
    if (!key) return
    event.preventDefault()
    event.stopPropagation()
    applyBinding(id, key, 'change')
  }

  function captureSearchKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return
    if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      setSearchedKey(null)
      return
    }
    const key = readShortcutKey(event.nativeEvent)
    if (!key) return
    event.preventDefault()
    event.stopPropagation()
    setSearchedKey(key)
  }

  return (
    <>
      <div className="settings-shortcut-toolbar">
        <button
          type="button"
          className="settings-pill-button settings-pill-button--muted settings-shortcuts-reset"
          onClick={() => {
            onChange({})
            setRecording(null)
            setConflict(false)
            setFeedback('已恢复所有应用快捷键。')
          }}
        >
          全部重置为默认值
        </button>
        <label className="settings-shortcut-search">
          <Search size={15} aria-hidden="true" />
          {keySearch ? (
            <input key="key" ref={searchRef} readOnly autoFocus aria-label="捕获搜索快捷键" aria-describedby="shortcut-key-help" placeholder="按下要查找的组合键" value={searchedKey ? formatShortcut(searchedKey).replace(/ \+ /g, '') : ''} onKeyDown={captureSearchKey} />
          ) : (
            <input key="name" ref={searchRef} type="search" aria-label="搜索键盘快捷键" placeholder="搜索快捷键" value={query} onChange={(event) => { setRecording(null); setQuery(event.currentTarget.value) }} />
          )}
        </label>
        <CodexCheckbox
          className="settings-shortcut-mode"
          checked={keySearch}
          label="按键搜索"
          onChange={(checked) => {
            setKeySearch(checked)
            setRecording(null)
            setConflict(false)
            setFeedback('')
            window.requestAnimationFrame(() => searchRef.current?.focus())
          }}
        />
      </div>
      <p className="settings-shortcut-help" id="shortcut-key-help">按键组合需包含 ⌘ 或 Ctrl。录入时按 Esc 取消。</p>
      <div className="settings-shortcut-categories" role="group" aria-label="快捷键分类">
        {categories.map((item) => (
          <button
            type="button"
            key={item}
            className={`settings-chip${category === item ? ' is-active' : ''}`}
            aria-pressed={category === item}
            onClick={() => {
              setCategory(item)
              setRecording(null)
              setConflict(false)
              setFeedback('')
            }}
          >
            {item}
          </button>
        ))}
      </div>
      <p className="settings-inline-status settings-shortcut-feedback" role="status">{feedback}</p>
      <div className="settings-shortcut-list">
        {visible.map((item) => {
          const isRecording = recording === item.id
          const key = getShortcutKey(item, overrides)
          return (
            <div className="settings-shortcut-row" key={item.id} data-shortcut-id={item.id}>
              <div className="info-row__copy"><strong>{item.label}</strong><p>{item.description}</p></div>
              <div className="settings-shortcut-actions">
                {isRecording ? (
                  <>
                    <input className="settings-shortcut-capture" readOnly autoFocus value="" placeholder="按下组合键…" aria-label={`为「${item.label}」录入快捷键`} aria-invalid={conflict || undefined} aria-describedby="shortcut-key-help" onKeyDown={(event) => recordKey(event, item.id)} />
                    <button type="button" className="settings-pill-button settings-pill-button--outline" onClick={() => { setFeedback(''); closeRecorder(item.id) }}>取消</button>
                  </>
                ) : (
                  <>
                    {key ? <kbd className="settings-shortcut-kbd">{formatShortcut(key).replace(/ \+ /g, '')}</kbd> : <span className="settings-shortcut-unassigned">未分配</span>}
                    <button
                      type="button"
                      className="settings-icon-action"
                      id={`edit-shortcut-${item.id}`}
                      aria-label={`${key ? '更改' : '设置'}「${item.label}」的快捷键`}
                      onClick={() => {
                        setRecording(item.id)
                        setConflict(false)
                        setFeedback('')
                      }}
                    >
                      <Pencil size={14} strokeWidth={1.7} aria-hidden="true" />
                    </button>
                    {key && (
                      <button type="button" className="settings-icon-action settings-icon-action--danger" aria-label={`清除「${item.label}」的快捷键`} onClick={() => applyBinding(item.id, null, 'clear')}>
                        <Trash2 size={14} strokeWidth={1.7} aria-hidden="true" />
                      </button>
                    )}
                    {overrides[item.id] !== undefined && (
                      <button type="button" className="settings-secondary-button" aria-label={`恢复「${item.label}」的默认快捷键`} onClick={() => applyBinding(item.id, item.defaultKey, 'restore')}>
                        恢复默认
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          )
        })}
        {references.length > 0 && (
          <details className="settings-shortcut-reference" open={visible.length === 0 ? true : undefined}>
            <summary>桌面端快捷键参考</summary>
            <dl>
              {references.map((item) => (
                <div className="settings-shortcut-row" key={item.label}>
                  <dt>{item.label}</dt>
                  <dd>{item.key ? <kbd className="settings-shortcut-kbd">{formatShortcut(item.key).replace(/ \+ /g, '')}</kbd> : '未分配'}</dd>
                </div>
              ))}
            </dl>
          </details>
        )}
        {!visible.length && !references.length && <p className="settings-empty-text" role="status">没有找到匹配的快捷键。</p>}
      </div>
    </>
  )
}
