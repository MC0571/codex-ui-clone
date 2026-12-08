import { useRef, useState, type KeyboardEvent } from 'react'
import { Keyboard, Pencil, RotateCcw, Search, Trash2 } from 'lucide-react'
import { enterBehaviorOptions, type Preferences } from '../../lib/preferences'
import {
  formatShortcut,
  getShortcutKey,
  readShortcutKey,
  sameShortcut,
  shortcuts,
  type ShortcutId,
  type ShortcutOverrides,
} from '../../lib/shortcuts'
import { CodexSelect } from '../CodexControls'
import { SettingsSection } from './SettingsPrimitives'

const shortcutCategories = ['全部', '聊天', '语音', 'dot', '导航', '浏览器', '文档', '编程', '其他'] as const
type ShortcutCategory = (typeof shortcutCategories)[number]

const desktopReferenceShortcuts: readonly {
  id: string
  label: string
  description: string
  category: Exclude<ShortcutCategory, '全部'>
  key: string | null
}[] = [
  { id: 'ref-temp-chat', label: '新建临时聊天', description: '创建一个不写入左侧历史记录的临时对话', category: '聊天', key: 'Meta+Shift+N' },
  { id: 'ref-copy-md', label: '复制为 Markdown', description: '将当前助手回复复制为 Markdown 格式', category: '聊天', key: null },
  { id: 'ref-rename-chat', label: '重命名聊天', description: '快速修改当前会话标题', category: '聊天', key: 'Meta+Alt+R' },
  { id: 'ref-archive-chat', label: '归档聊天', description: '将当前会话移入已归档列表', category: '聊天', key: null },
  { id: 'ref-dictation', label: '开始或停止听写', description: '在当前输入框中触发语音听写输入', category: '语音', key: 'Mod+Shift+V' },
  { id: 'ref-read-aloud', label: '朗读最新回复', description: '使用系统语音朗读当前助手回答', category: '语音', key: null },
  { id: 'ref-dot-companion', label: '打开 dot 伴侣', description: '呼出或聚焦桌面 dot 悬浮伙伴', category: 'dot', key: 'Mod+Shift+D' },
  { id: 'ref-dot-voice', label: '切换 dot 语音通道', description: '在当前上下文中开启或暂停 dot 语音', category: 'dot', key: null },
  { id: 'ref-browser-url', label: '聚焦浏览器地址栏', description: '聚焦右侧内置网页预览地址输入栏', category: '浏览器', key: 'Meta+L' },
  { id: 'ref-browser-back', label: '浏览器返回', description: '在内置预览历史中返回上一页', category: '浏览器', key: 'Meta+ArrowLeft' },
  { id: 'ref-doc-new', label: '新建文档页面', description: '在右侧工作区创建新的 Markdown 页面', category: '文档', key: 'Mod+Alt+P' },
  { id: 'ref-doc-export', label: '导出当前文档', description: '将当前预览文档导出到本地文件', category: '文档', key: null },
  { id: 'ref-open-terminal', label: '打开终端', description: '在右侧工作区打开本地命令终端', category: '编程', key: 'Control+`' },
  { id: 'ref-search-files', label: '搜索文件…', description: '快速定位并打开工作区文件', category: '编程', key: 'Meta+P' },
]

function formatCompactShortcut(key: string): string {
  return formatShortcut(key).replace(/ \+ /g, '')
}

/**
 * Renders the keyboard shortcuts customization section.
 */
export function ShortcutsSettingsSection({
  overrides,
  onChange,
  enterBehavior,
  onEnterBehaviorChange,
}: {
  overrides: ShortcutOverrides
  onChange: (overrides: ShortcutOverrides) => void
  enterBehavior?: Preferences['enterBehavior']
  onEnterBehaviorChange?: (value: Preferences['enterBehavior']) => void
}) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<ShortcutCategory>('全部')
  const [keySearch, setKeySearch] = useState(false)
  const [searchedKey, setSearchedKey] = useState<string | null>(null)
  const [recording, setRecording] = useState<{ id: ShortcutId; slot: 'primary' | 'secondary' } | null>(null)
  const [secondaryBindings, setSecondaryBindings] = useState<Partial<Record<ShortcutId, string | null>>>({
    'new-chat': 'Mod+Shift+O',
  })
  const [feedback, setFeedback] = useState('')
  const [conflict, setConflict] = useState(false)
  const searchRef = useRef<HTMLInputElement>(null)
  const term = query.trim().toLocaleLowerCase()

  function matches(item: { label: string; category: string; description?: string }, keys: (string | null | undefined)[]) {
    if (category !== '全部' && item.category !== category) return false
    if (keySearch) return !searchedKey || keys.some((key) => sameShortcut(key ?? null, searchedKey))
    const keyLabels = keys.filter(Boolean).map((key) => formatShortcut(key!)).join(' ')
    return `${item.label} ${item.description ?? ''} ${keyLabels}`.toLocaleLowerCase().includes(term)
  }

  const visibleEditable = shortcuts.filter((item) => matches(item, [getShortcutKey(item, overrides), secondaryBindings[item.id]]))
  const visibleReference = desktopReferenceShortcuts.filter((item) => matches(item, [item.key]))
  const categoriesToRender = category === '全部' ? shortcutCategories.slice(1) : [category]

  function closeRecorder(id: ShortcutId) {
    setRecording(null)
    setConflict(false)
    window.requestAnimationFrame(() => {
      const target = document.getElementById(`edit-shortcut-${id}`) ?? searchRef.current
      target?.focus({ preventScroll: true })
    })
  }

  function applyBinding(
    id: ShortcutId,
    slot: 'primary' | 'secondary',
    key: string | null,
    action: 'change' | 'clear' | 'restore',
  ) {
    if (key) {
      const existing = shortcuts.find((item) => {
        if (item.id === id) return false
        return sameShortcut(getShortcutKey(item, overrides), key) || sameShortcut(secondaryBindings[item.id] ?? null, key)
      })
      if (existing) {
        setConflict(recording?.id === id)
        setFeedback(`该组合已用于「${existing.label}」。`)
        return
      }
    }

    if (slot === 'secondary') {
      setSecondaryBindings((current) => ({ ...current, [id]: key }))
    } else {
      const next = { ...overrides, [id]: key }
      if (action === 'restore') delete next[id]
      onChange(next)
    }

    if (recording?.id === id || action !== 'change') closeRecorder(id)
    const label = shortcuts.find((item) => item.id === id)?.label
    setFeedback(key ? `「${label}」已设为 ${formatCompactShortcut(key)}。` : `已清除「${label}」的快捷键。`)
  }

  function recordKey(event: KeyboardEvent<HTMLInputElement>, id: ShortcutId, slot: 'primary' | 'secondary') {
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
    applyBinding(id, slot, key, 'change')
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
      <div className="settings-header-actions">
        <button
          type="button"
          className="settings-pill-button settings-pill-button--muted settings-shortcuts-reset"
          onClick={() => {
            onChange({})
            setSecondaryBindings({ 'new-chat': 'Mod+Shift+O' })
            setRecording(null)
            setConflict(false)
            setFeedback('已恢复所有应用快捷键。')
          }}
        >
          全部重置为默认值
        </button>
      </div>

      <div className="settings-shortcut-controls">
        <label className="settings-shortcut-search-bar">
          <Search size={15} aria-hidden="true" />
          {keySearch ? (
            <input
              key="key"
              ref={searchRef}
              readOnly
              autoFocus
              aria-label="捕获搜索快捷键"
              aria-describedby="shortcut-key-help"
              placeholder="按下要查找的组合键"
              value={searchedKey ? formatCompactShortcut(searchedKey) : ''}
              onKeyDown={captureSearchKey}
            />
          ) : (
            <input
              key="name"
              ref={searchRef}
              type="search"
              aria-label="搜索快捷键"
              placeholder="搜索快捷键"
              value={query}
              onChange={(event) => {
                setRecording(null)
                setQuery(event.currentTarget.value)
              }}
            />
          )}
          <button
            type="button"
            className={`settings-shortcut-key-toggle${keySearch ? ' is-active' : ''}`}
            aria-pressed={keySearch}
            aria-label="按键搜索"
            title="按键搜索"
            onClick={() => {
              const next = !keySearch
              setKeySearch(next)
              setRecording(null)
              setConflict(false)
              setFeedback('')
              window.requestAnimationFrame(() => searchRef.current?.focus())
            }}
          >
            <Keyboard size={14} strokeWidth={1.7} aria-hidden="true" />
          </button>
        </label>

        {(keySearch || recording !== null) && (
          <p className="settings-shortcut-help" id="shortcut-key-help">
            按键组合需包含 ⌘ 或 Ctrl。录入时按 Esc 取消。
          </p>
        )}

        <div className="settings-shortcut-categories" role="group" aria-label="快捷键分类">
          {shortcutCategories.map((item) => (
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
      </div>

      <div className="settings-shortcut-groups">
        {categoriesToRender.map((groupName) => {
          const editableRows = visibleEditable.filter((item) => item.category === groupName)
          const referenceRows = visibleReference.filter((item) => item.category === groupName)
          const showSendMessageRow =
            groupName === '聊天' &&
            enterBehavior !== undefined &&
            onEnterBehaviorChange !== undefined &&
            !keySearch &&
            `发送消息 选择按 Enter 时发送提示词还是换行`.toLocaleLowerCase().includes(term)

          if (!editableRows.length && !referenceRows.length && !showSendMessageRow) return null
          return (
            <SettingsSection key={groupName} title={groupName}>
              {showSendMessageRow && (
                <div className="settings-shortcut-row settings-shortcut-row--select">
                  <div className="info-row__copy">
                    <strong>发送消息</strong>
                    <p>选择按 Enter 时发送提示词还是换行</p>
                  </div>
                  <CodexSelect
                    ariaLabel="发送消息"
                    align="end"
                    value={enterBehavior}
                    onChange={(value) => onEnterBehaviorChange(value as Preferences['enterBehavior'])}
                    options={enterBehaviorOptions.map((item) => ({
                      value: item.id,
                      label: item.label,
                      description: item.description,
                    }))}
                  />
                </div>
              )}
              {editableRows.map((item) => {
                const primaryKey = getShortcutKey(item, overrides)
                const hasSecondarySlot = item.id === 'new-chat' || secondaryBindings[item.id] !== undefined
                const secondaryKey = secondaryBindings[item.id] ?? null
                const slots: { slot: 'primary' | 'secondary'; value: string | null }[] = hasSecondarySlot
                  ? [
                      { slot: 'primary', value: primaryKey },
                      { slot: 'secondary', value: secondaryKey },
                    ]
                  : [{ slot: 'primary', value: primaryKey }]

                return (
                  <div className="settings-shortcut-row" key={item.id} data-shortcut-id={item.id}>
                    <div className="info-row__copy">
                      <strong>{item.label}</strong>
                      <p>{item.description}</p>
                    </div>
                    <div className="settings-shortcut-bindings">
                      {slots.map(({ slot, value }) => {
                        const isRecordingSlot = recording?.id === item.id && recording.slot === slot
                        return (
                          <div className="settings-shortcut-binding-line" key={slot}>
                            {isRecordingSlot ? (
                              <>
                                <input
                                  className="settings-shortcut-capture"
                                  readOnly
                                  autoFocus
                                  value=""
                                  placeholder="按下组合键…"
                                  aria-label={`为「${item.label}」录入快捷键`}
                                  aria-invalid={conflict || undefined}
                                  aria-describedby="shortcut-key-help"
                                  onKeyDown={(event) => recordKey(event, item.id, slot)}
                                />
                                <button
                                  type="button"
                                  className="settings-pill-button settings-pill-button--outline"
                                  onClick={() => {
                                    setFeedback('')
                                    closeRecorder(item.id)
                                  }}
                                >
                                  取消
                                </button>
                              </>
                            ) : (
                              <>
                                <div className="settings-shortcut-pill-group">
                                  {value ? (
                                    <kbd className="settings-shortcut-kbd">{formatCompactShortcut(value)}</kbd>
                                  ) : (
                                    <span className="settings-shortcut-unassigned">未分配</span>
                                  )}
                                  <button
                                    type="button"
                                    className="settings-icon-action"
                                    id={slot === 'primary' ? `edit-shortcut-${item.id}` : undefined}
                                    aria-label={`${value ? '更改' : '设置'}「${item.label}」的快捷键`}
                                    title={value ? '更改快捷键' : '设置快捷键'}
                                    onClick={() => {
                                      setRecording({ id: item.id, slot })
                                      setConflict(false)
                                      setFeedback('')
                                    }}
                                  >
                                    <Pencil size={14} strokeWidth={1.7} aria-hidden="true" />
                                  </button>
                                </div>
                                <div className="settings-shortcut-row-tools">
                                  {slot === 'primary' && overrides[item.id] !== undefined && (
                                    <button
                                      type="button"
                                      className="settings-icon-action"
                                      aria-label={`恢复「${item.label}」的默认快捷键`}
                                      title="恢复默认"
                                      onClick={() => applyBinding(item.id, slot, item.defaultKey, 'restore')}
                                    >
                                      <RotateCcw size={13} strokeWidth={1.7} aria-hidden="true" />
                                    </button>
                                  )}
                                  {value && (
                                    <button
                                      type="button"
                                      className="settings-icon-action settings-icon-action--danger"
                                      aria-label={`清除「${item.label}」的快捷键`}
                                      title="清除快捷键"
                                      onClick={() => applyBinding(item.id, slot, null, 'clear')}
                                    >
                                      <Trash2 size={14} strokeWidth={1.7} aria-hidden="true" />
                                    </button>
                                  )}
                                </div>
                              </>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
              {referenceRows.map((item) => (
                <div className="settings-shortcut-row" key={item.id}>
                  <div className="info-row__copy">
                    <strong>{item.label}</strong>
                    <p>{item.description}</p>
                  </div>
                  <div className="settings-shortcut-bindings">
                    <div className="settings-shortcut-binding-line">
                      <div className="settings-shortcut-pill-group">
                        {item.key ? (
                          <kbd className="settings-shortcut-kbd">{formatCompactShortcut(item.key)}</kbd>
                        ) : (
                          <span className="settings-shortcut-unassigned">未分配</span>
                        )}
                      </div>
                      <div className="settings-shortcut-row-tools" />
                    </div>
                  </div>
                </div>
              ))}
            </SettingsSection>
          )
        })}

        {!visibleEditable.length && !visibleReference.length && (
          <p className="settings-empty-text" role="status">没有找到匹配的快捷键。</p>
        )}
      </div>
    </>
  )
}
