import {
  ArrowUp,
  AtSign,
  AudioLines,
  Check,
  Cloud,
  FileCode2,
  Folder,
  FolderGit2,
  Image as ImageIcon,
  Laptop,
  Mic,
  Paperclip,
  Plus,
  Shield,
  Sparkles,
  Square,
  X,
} from 'lucide-react'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { useDismissible } from '../hooks/useDismissible'
import type { Project } from '../lib/data'
import type { EnterBehavior } from '../lib/preferences'
import {
  accessList,
  effortSteps,
  executionList,
  modelList,
  sampleDictations,
  type AccessLevel,
  type ComposerAttachment,
  type ComposerDraftSeed,
  type ComposerSendPayload,
  type ExecutionMode,
  type ReasoningEffort,
} from './composer/composer-config'
import { ComposerEffortPopover } from './composer/ComposerEffortPopover'
import './composer-effort.css'

export type {
  AccessLevel,
  ComposerAttachment,
  ComposerDraftSeed,
  ComposerSendPayload,
  ExecutionMode,
  ReasoningEffort,
} from './composer/composer-config'

interface ComposerProps {
  value?: string
  draft?: string
  onChange?: (value: string) => void
  onDraftChange?: (value: string) => void
  draftSeed?: ComposerDraftSeed
  onSend: (payload?: ComposerSendPayload) => void
  generating?: boolean
  onStop?: () => void
  variant?: 'thread' | 'home'
  projectName?: string
  projects?: Project[]
  activeProjectId?: string
  onSelectProject?: (id: string) => void
  onAction?: (message: string) => void
  enterBehavior?: EnterBehavior
  model?: string
  onModelChange?: (model: string) => void
  effort?: ReasoningEffort
  onEffortChange?: (effort: ReasoningEffort) => void
  executionMode?: ExecutionMode
  onExecutionModeChange?: (mode: ExecutionMode) => void
  accessLevel?: AccessLevel
  onAccessLevelChange?: (level: AccessLevel) => void
}

export function Composer({
  value: valueProp,
  draft,
  onChange: onChangeProp,
  onDraftChange,
  draftSeed,
  onSend,
  generating = false,
  onStop,
  variant = 'thread',
  projectName = 'Northstar',
  projects = [],
  activeProjectId,
  onSelectProject,
  onAction,
  enterBehavior = 'enter-send',
  model = 'gpt-6.2-sol-max',
  onModelChange,
  effort = 'max',
  onEffortChange,
  executionMode = 'local',
  onExecutionModeChange,
  accessLevel = 'full',
  onAccessLevelChange,
}: ComposerProps) {
  const [attachments, setAttachments] = useState<ComposerAttachment[]>([])
  const [openMenu, setOpenMenu] = useState<'attach' | 'access' | 'model' | 'workspace' | null>(null)
  const [voiceActive, setVoiceActive] = useState(false)
  const [dictating, setDictating] = useState(false)
  const [dictateSeconds, setDictateSeconds] = useState(0)

  const [localModel, setLocalModel] = useState(model)
  const [localEffort, setLocalEffort] = useState<ReasoningEffort>(effort)
  const [localMode, setLocalMode] = useState<ExecutionMode>(executionMode)
  const [localAccess, setLocalAccess] = useState<AccessLevel>(accessLevel)

  const currentModel = onModelChange ? model : localModel
  const currentEffort = onEffortChange ? effort : localEffort
  const currentMode = onExecutionModeChange ? executionMode : localMode
  const currentAccess = onAccessLevelChange ? accessLevel : localAccess

  const [localValue, setLocalValue] = useState('')
  const isControlled = valueProp !== undefined || draft !== undefined
  const value = isControlled ? (valueProp ?? draft ?? '') : localValue
  const onChange = (next: string) => {
    if (!isControlled) setLocalValue(next)
    onChangeProp?.(next)
    onDraftChange?.(next)
  }
  const isHome = variant === 'home'
  const hasContent = value.trim().length > 0 || attachments.length > 0

  const rootRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const modelTriggerRef = useRef<HTMLButtonElement>(null)
  const sampleIdx = useRef(0)
  const lastSeedIdRef = useRef<number | null>(null)

  useEffect(() => {
    if (!draftSeed || draftSeed.id === lastSeedIdRef.current) return
    lastSeedIdRef.current = draftSeed.id
    if (!isControlled) {
      setLocalValue(draftSeed.text)
    }
    onChangeProp?.(draftSeed.text)
    onDraftChange?.(draftSeed.text)
    if (draftSeed.text.trim().length > 0) {
      textareaRef.current?.focus()
    }
  }, [draftSeed, isControlled, onChangeProp, onDraftChange])

  useEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(160, Math.max(50, el.scrollHeight))}px`
  }, [value])

  useDismissible(openMenu !== null, [rootRef], () => setOpenMenu(null))

  useEffect(() => {
    if (!dictating) return
    setDictateSeconds(0)
    const timer = window.setInterval(() => setDictateSeconds((s) => s + 1), 1000)
    return () => window.clearInterval(timer)
  }, [dictating])

  const submitMessage = () => {
    if (!hasContent || generating) return
    onSend({
      text: value.trim(),
      attachments,
      model: currentModel,
      effort: currentEffort,
      executionMode: currentMode,
      accessLevel: currentAccess,
    })
    setLocalValue('')
    setAttachments([])
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.nativeEvent.isComposing || event.key !== 'Enter') return
    const hasMod = event.metaKey || event.ctrlKey
    if (enterBehavior === 'enter-newline') {
      if (hasMod) {
        event.preventDefault()
        submitMessage()
      }
      return
    }
    if (!event.shiftKey) {
      event.preventDefault()
      submitMessage()
    }
  }

  const addAttachment = (item: ComposerAttachment) => {
    setAttachments((prev) => (prev.some((x) => x.name === item.name) ? prev : [...prev, item]))
    setOpenMenu(null)
  }

  const completeDictation = () => {
    const snippet = sampleDictations[sampleIdx.current % sampleDictations.length]
    sampleIdx.current += 1
    onChange(value ? `${value.trim()} ${snippet}` : snippet)
    setDictating(false)
    textareaRef.current?.focus()
    onAction?.('已插入语音听写文本')
  }

  const activeModelMeta = modelList.find((m) => m.id === currentModel) ?? modelList[0]
  const activeEffortMeta = effortSteps.find((e) => e.id === currentEffort) ?? effortSteps[3]
  const activeModeMeta = executionList.find((m) => m.id === currentMode) ?? executionList[0]
  const activeAccessMeta = accessList.find((a) => a.id === currentAccess) ?? accessList[0]

  return (
    <div ref={rootRef} className={`composer-anchor${isHome ? ' composer-anchor--home' : ''}`}>
      <input
        ref={fileInputRef}
        type="file"
        multiple
        hidden
        onChange={(event) => {
          const files = Array.from(event.currentTarget.files ?? [])
          files.forEach((file) => {
            addAttachment({
              id: `file-${Date.now()}-${file.name}`,
              name: file.name,
              kind: file.type.startsWith('image/') ? 'image' : 'file',
              meta: `${Math.max(1, Math.round(file.size / 1024))} KB`,
            })
          })
          event.currentTarget.value = ''
        }}
      />

      {isHome && (
        <div className="workspace-bar-wrap">
          <div className="workspace-bar">
            <button
              type="button"
              className="workspace-bar__item"
              onClick={() => setOpenMenu((m) => (m === 'workspace' ? null : 'workspace'))}
            >
              {currentMode === 'cloud' ? <Cloud size={14} /> : currentMode === 'worktree' ? <FolderGit2 size={14} /> : <Laptop size={14} />}
              <span>{activeModeMeta.label}</span>
            </button>

            <button
              type="button"
              className="workspace-bar__item"
              onClick={() => setOpenMenu((m) => (m === 'workspace' ? null : 'workspace'))}
            >
              <Folder size={14} />
              <span>{projectName}</span>
            </button>

            <button
              type="button"
              className="workspace-bar__more"
              aria-label="更多环境选项"
              onClick={() => setOpenMenu((m) => (m === 'workspace' ? null : 'workspace'))}
            >
              ···
            </button>
          </div>

          {openMenu === 'workspace' && (
            <div className="workspace-menu" role="menu" aria-label="选择执行环境与项目">
              <div className="model-menu__label">执行环境</div>
              {executionList.map((modeItem) => (
                <button
                  key={modeItem.id}
                  type="button"
                  role="menuitem"
                  className={`workspace-menu__item${currentMode === modeItem.id ? ' is-selected' : ''}`}
                  onClick={() => {
                    onExecutionModeChange ? onExecutionModeChange(modeItem.id) : setLocalMode(modeItem.id)
                    setOpenMenu(null)
                    onAction?.(`运行环境：${modeItem.label}`)
                  }}
                >
                  {modeItem.id === 'cloud' ? <Cloud size={15} /> : modeItem.id === 'worktree' ? <FolderGit2 size={15} /> : <Laptop size={15} />}
                  <span>
                    <strong>{modeItem.label}</strong>
                    <small>{modeItem.desc}</small>
                  </span>
                  {currentMode === modeItem.id && <Check size={14} />}
                </button>
              ))}
              {projects.length > 0 && (
                <>
                  <div className="profile-menu__divider" />
                  <div className="model-menu__label">当前项目</div>
                  {projects.slice(0, 6).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      role="menuitem"
                      className={`model-menu__item${p.id === activeProjectId ? ' is-selected' : ''}`}
                      onClick={() => {
                        onSelectProject?.(p.id)
                        setOpenMenu(null)
                      }}
                    >
                      <Folder size={14} />
                      <span>{p.name}</span>
                      {p.id === activeProjectId && <Check size={14} className="model-menu__check" />}
                    </button>
                  ))}
                </>
              )}
            </div>
          )}
        </div>
      )}

      <div className={`composer${isHome ? ' composer--home' : ''}`}>
        {attachments.length > 0 && (
          <div className="composer-attachments" aria-label="已附加文件">
            {attachments.map((item) => (
              <span key={item.id} className="composer-attachment">
                {item.kind === 'image' ? <ImageIcon size={12} /> : <FileCode2 size={12} />}
                <span>{item.name}</span>
                <button
                  type="button"
                  aria-label={`移除 ${item.name}`}
                  onClick={() => setAttachments((prev) => prev.filter((x) => x.id !== item.id))}
                >
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
        )}

        {dictating && (
          <div className="composer-voice-bar" role="status">
            <span className="composer-voice-dot" aria-hidden="true" />
            <span className="composer-voice-label">
              正在听写（00:{String(dictateSeconds).padStart(2, '0')}）
            </span>
            <span className="composer-voice-waves" aria-hidden="true">
              <i /><i /><i /><i /><i />
            </span>
            <button type="button" className="composer-voice-btn" onClick={() => setDictating(false)}>取消</button>
            <button type="button" className="composer-voice-btn is-primary" onClick={completeDictation}>插入</button>
          </div>
        )}

        <textarea
          ref={textareaRef}
          className="composer__input"
          value={value}
          onChange={(event) => onChange(event.currentTarget.value)}
          onKeyDown={handleKeyDown}
          rows={2}
          aria-label="输入提示词"
          placeholder="随心输入"
        />

        <div className="composer__footer">
          <div className="composer-attach-anchor">
            <button
              type="button"
              className="composer-icon-button"
              aria-label="添加文件与上下文"
              aria-expanded={openMenu === 'attach'}
              onClick={() => setOpenMenu((m) => (m === 'attach' ? null : 'attach'))}
            >
              <Plus size={18} strokeWidth={1.75} />
            </button>

            {openMenu === 'attach' && (
              <div className="codex-floating-menu composer-attach-menu" role="menu">
                <button type="button" role="menuitem" className="codex-floating-menu__item" onClick={() => { setOpenMenu(null); fileInputRef.current?.click() }}>
                  <Paperclip size={14} /><span>上传文件或图片…</span>
                </button>
                <button type="button" role="menuitem" className="codex-floating-menu__item" onClick={() => addAttachment({ id: `att-${Date.now()}`, name: 'VISION.md', kind: 'file', meta: '工作区' })}>
                  <FileCode2 size={14} /><span>附加 VISION.md</span>
                </button>
                <button type="button" role="menuitem" className="codex-floating-menu__item" onClick={() => { onChange(value ? `${value} @docs/WORKSPACE.md ` : '@docs/WORKSPACE.md '); setOpenMenu(null); textareaRef.current?.focus() }}>
                  <AtSign size={14} /><span>@ 引用工作区文件</span>
                </button>
                <button type="button" role="menuitem" className="codex-floating-menu__item" onClick={() => { onChange(value || '对照桌面应用截图核对当前线程与右侧摘要栏。'); setOpenMenu(null); textareaRef.current?.focus() }}>
                  <Sparkles size={14} /><span>填入核对提示词</span>
                </button>
              </div>
            )}
          </div>

          <div className="composer-permission">
            <button
              type="button"
              className={`composer-access${currentAccess !== 'full' ? ' is-neutral' : ''}`}
              aria-expanded={openMenu === 'access'}
              onClick={() => setOpenMenu((m) => (m === 'access' ? null : 'access'))}
            >
              {activeAccessMeta.label}
            </button>

            {openMenu === 'access' && (
              <div className="workspace-menu" role="menu" aria-label="权限级别">
                {accessList.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="menuitem"
                    className={`workspace-menu__item${currentAccess === item.id ? ' is-selected' : ''}`}
                    onClick={() => {
                      onAccessLevelChange ? onAccessLevelChange(item.id) : setLocalAccess(item.id)
                      setOpenMenu(null)
                      onAction?.(`权限策略：${item.label}`)
                    }}
                  >
                    <Shield size={14} />
                    <span>
                      <strong>{item.label}</strong>
                      <small>{item.desc}</small>
                    </span>
                    {currentAccess === item.id && <Check size={14} />}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="composer__spacer" />

          <div className="model-picker">
            <button
              ref={modelTriggerRef}
              type="button"
              className="model-trigger"
              aria-expanded={openMenu === 'model'}
              onClick={() => setOpenMenu((m) => (m === 'model' ? null : 'model'))}
            >
              <span className="model-trigger__label">{activeModelMeta.label}</span>
              <span className="model-tag">{activeEffortMeta.label}</span>
            </button>

            {openMenu === 'model' && (
              <ComposerEffortPopover
                currentModel={currentModel}
                activeModelLabel={activeModelMeta.label}
                currentEffort={currentEffort}
                activeEffortLabel={activeEffortMeta.label}
                onSelectModel={(modelId, label) => {
                  onModelChange ? onModelChange(modelId) : setLocalModel(modelId)
                  onAction?.(`已切换模型：${label}`)
                }}
                onSelectEffort={(nextEffort, label) => {
                  onEffortChange ? onEffortChange(nextEffort) : setLocalEffort(nextEffort)
                  onAction?.(`思考深度：${label}`)
                }}
                onClose={() => {
                  setOpenMenu(null)
                  modelTriggerRef.current?.focus()
                }}
              />
            )}
          </div>

          <button
            type="button"
            className={`composer-icon-button${dictating ? ' is-recording' : ''}`}
            aria-label={dictating ? '停止语音听写' : '语音听写'}
            onClick={() => setDictating((v) => !v)}
          >
            {dictating ? <Square size={12} fill="currentColor" /> : <Mic size={16} strokeWidth={1.7} />}
          </button>

          {generating ? (
            <button
              type="button"
              className="composer-submit composer-submit--stop"
              aria-label="停止生成"
              onClick={onStop}
            >
              <span className="stop-square" />
            </button>
          ) : hasContent ? (
            <button
              type="button"
              className="composer-submit"
              aria-label="发送"
              onClick={submitMessage}
            >
              <ArrowUp size={16} strokeWidth={2.2} />
            </button>
          ) : (
            <button
              type="button"
              className={`composer-submit${voiceActive ? ' is-voice-on' : ''}`}
              aria-label="语音模式"
              aria-pressed={voiceActive}
              onClick={() => {
                const next = !voiceActive
                setVoiceActive(next)
                onAction?.(next ? '已开启语音对话模式（本地演示）' : '已退出语音对话模式')
              }}
            >
              <AudioLines size={16} strokeWidth={1.9} />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
