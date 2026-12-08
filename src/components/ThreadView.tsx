import {
  ArrowDown,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  FileCode2,
  GitFork,
  MoreHorizontal,
  Paperclip,
  Quote,
  ThumbsDown,
  ThumbsUp,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useDismissible } from '../hooks/useDismissible'
import { useSafeTimeout } from '../hooks/useSafeTimeout'
import type { Block, Message, SubagentRun } from '../lib/data'
import type { EnterBehavior } from '../lib/preferences'
import { Composer, type AccessLevel, type ComposerDraftSeed, type ComposerSendPayload, type ExecutionMode, type ReasoningEffort } from './Composer'
import { RightPanel } from './RightPanel'

interface ThreadViewProps {
  messages: Message[]
  draftSeed?: ComposerDraftSeed
  onSend: (payload?: ComposerSendPayload) => void
  generating: boolean
  onStop: () => void
  rightPanelOpen: boolean
  onTogglePanel: () => void
  onAction: (message: string) => void
  onForkFromMessage?: (messageId: string) => void
  onMessageFeedback?: (messageId: string, feedback: 'up' | 'down' | null) => void
  onOpenChanges?: () => void
  onOpenFile?: (path: string) => void
  onOpenSideChat?: (seedPrompt?: string) => void
  onOpenSubagent?: (subagent: SubagentRun) => void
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

function renderInlineFormatted(text: string) {
  const parts = text.split(/(`[^`]+`)/g)
  return parts.map((part, index) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code key={index} className="inline-code">
          {part.slice(1, -1)}
        </code>
      )
    }
    return <span key={index}>{part}</span>
  })
}

export function messagePlainText(blocks: Block[]): string {
  return blocks
    .map((block) => {
      if (block.type === 'p') return block.text
      if (block.type === 'ol') return block.items.map((item, i) => `${i + 1}. ${item}`).join('\n')
      if (block.type === 'code') return `\`\`\`${block.language}\n${block.code}\n\`\`\``
      if (block.type === 'reasoning') return `> ${block.title}: ${block.detail}`
      return `变更文件: ${block.files.join(', ')}`
    })
    .join('\n\n')
}

export const ThreadView = memo(function ThreadView({
  messages,
  draftSeed,
  onSend,
  generating,
  onStop,
  rightPanelOpen,
  onTogglePanel,
  onAction,
  onForkFromMessage,
  onMessageFeedback,
  onOpenChanges,
  onOpenFile,
  onOpenSideChat,
  onOpenSubagent,
  enterBehavior,
  model,
  onModelChange,
  effort,
  onEffortChange,
  executionMode,
  onExecutionModeChange,
  accessLevel,
  onAccessLevelChange,
}: ThreadViewProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [showScrollBottom, setShowScrollBottom] = useState(false)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [speakingId, setSpeakingId] = useState<string | null>(null)
  const [expandedReasoning, setExpandedReasoning] = useState<Record<string, boolean>>({})
  const [openMessageMenuId, setOpenMessageMenuId] = useState<string | null>(null)
  const [copiedCodeKey, setCopiedCodeKey] = useState<string | null>(null)
  const timeouts = useSafeTimeout()
  const copiedTimerRef = useRef<number | null>(null)
  const copiedCodeTimerRef = useRef<number | null>(null)
  const [quoteSeed, setQuoteSeed] = useState<{ id: number; parentId: number | undefined; text: string } | null>(null)
  const nextQuoteIdRef = useRef(1)

  const composerSeed = useMemo<ComposerDraftSeed | undefined>(() => {
    if (quoteSeed && quoteSeed.parentId === draftSeed?.id) {
      return { id: -quoteSeed.id, text: quoteSeed.text }
    }
    return draftSeed
  }, [draftSeed, quoteSeed])

  const handleSend = useCallback((payload?: ComposerSendPayload) => {
    setQuoteSeed(null)
    onSend(payload)
  }, [onSend])

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [messages.length, generating])

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel()
      }
    }
  }, [])

  const handleCopyMessage = (message: Message) => {
    navigator.clipboard?.writeText(messagePlainText(message.blocks)).catch(() => {})
    timeouts.clear(copiedTimerRef.current)
    setCopiedId(message.id)
    onAction('已复制本条内容')
    copiedTimerRef.current = timeouts.set(() => {
      copiedTimerRef.current = null
      setCopiedId((cur) => (cur === message.id ? null : cur))
    }, 1600)
  }

  const handleToggleSpeak = (message: Message) => {
    const content = messagePlainText(message.blocks)
    if (speakingId === message.id) {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel()
      setSpeakingId(null)
      onAction('已停止朗读')
      return
    }
    setSpeakingId(message.id)
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel()
      const utterance = new SpeechSynthesisUtterance(content)
      utterance.lang = 'zh-CN'
      utterance.onend = () => setSpeakingId((cur) => (cur === message.id ? null : cur))
      utterance.onerror = () => setSpeakingId((cur) => (cur === message.id ? null : cur))
      window.speechSynthesis.speak(utterance)
    }
    onAction('正在朗读当前回复')
  }

  return (
    <div className="main-panel">
      <div className="content-shell">
        <div className="content-column">
          <div
            ref={scrollRef}
            className="thread-scroll"
            onScroll={(event) => {
              const el = event.currentTarget
              const distance = el.scrollHeight - el.scrollTop - el.clientHeight
              setShowScrollBottom(distance > 140)
            }}
          >
            <div className="thread-column">
              {messages.map((message) => (
                <MessageRow
                  key={message.id}
                  message={message}
                  copied={copiedId === message.id}
                  speaking={speakingId === message.id}
                  expandedReasoning={expandedReasoning}
                  onToggleReasoning={(key) =>
                    setExpandedReasoning((prev) => ({ ...prev, [key]: !prev[key] }))
                  }
                  copiedCodeKey={copiedCodeKey}
                  onCopyCode={(key, code) => {
                    navigator.clipboard?.writeText(code).catch(() => {})
                    timeouts.clear(copiedCodeTimerRef.current)
                    setCopiedCodeKey(key)
                    onAction('已复制代码片段')
                    copiedCodeTimerRef.current = timeouts.set(() => {
                      copiedCodeTimerRef.current = null
                      setCopiedCodeKey((cur) => (cur === key ? null : cur))
                    }, 1500)
                  }}
                  onCopy={() => handleCopyMessage(message)}
                  onFeedback={(fb) => onMessageFeedback?.(message.id, fb)}
                  onSpeak={() => handleToggleSpeak(message)}
                  menuOpen={openMessageMenuId === message.id}
                  onToggleMenu={() =>
                    setOpenMessageMenuId((cur) => (cur === message.id ? null : message.id))
                  }
                  onCloseMenu={() => setOpenMessageMenuId(null)}
                  onFork={() => {
                    setOpenMessageMenuId(null)
                    onForkFromMessage?.(message.id)
                  }}
                  onQuoteToComposer={() => {
                    setOpenMessageMenuId(null)
                    const quote = messagePlainText(message.blocks).split('\n')[0]?.slice(0, 80) ?? ''
                    setQuoteSeed({
                      id: nextQuoteIdRef.current++,
                      parentId: draftSeed?.id,
                      text: `关于「${quote}」请进一步展开并给出具体实现：`,
                    })
                  }}
                  onOpenFile={onOpenFile}
                  onOpenChanges={onOpenChanges}
                />
              ))}

              {generating && (
                <div className="thinking-row" role="status" aria-live="polite">
                  <span className="thinking-shimmer" aria-hidden="true" />
                  <span>正在思考与整理…</span>
                </div>
              )}

              <div className="thread-tail" />
            </div>
          </div>

          {showScrollBottom && (
            <button
              type="button"
              className="scroll-to-latest scroll-to-latest--floating"
              aria-label="滚回最新消息"
              onClick={() => scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })}
            >
              <ArrowDown size={14} />
            </button>
          )}

          <Composer
            draftSeed={composerSeed}
            onSend={handleSend}
            generating={generating}
            onStop={onStop}
            onAction={onAction}
            enterBehavior={enterBehavior}
            model={model}
            onModelChange={onModelChange}
            effort={effort}
            onEffortChange={onEffortChange}
            executionMode={executionMode}
            onExecutionModeChange={onExecutionModeChange}
            accessLevel={accessLevel}
            onAccessLevelChange={onAccessLevelChange}
          />
        </div>

        {rightPanelOpen && (
          <RightPanel
            onClose={onTogglePanel}
            onAction={onAction}
            onOpenChanges={onOpenChanges}
            onOpenFile={onOpenFile}
            onOpenSideChat={onOpenSideChat}
            onOpenSubagent={onOpenSubagent}
          />
        )}
      </div>
    </div>
  )
})

interface MessageRowProps {
  message: Message
  copied: boolean
  speaking: boolean
  expandedReasoning: Record<string, boolean>
  onToggleReasoning: (key: string) => void
  copiedCodeKey: string | null
  onCopyCode: (key: string, code: string) => void
  onCopy: () => void
  onFeedback: (feedback: 'up' | 'down' | null) => void
  onSpeak: () => void
  menuOpen: boolean
  onToggleMenu: () => void
  onCloseMenu: () => void
  onFork: () => void
  onQuoteToComposer: () => void
  onOpenFile?: (path: string) => void
  onOpenChanges?: () => void
}

function MessageRow({
  message,
  copied,
  speaking,
  expandedReasoning,
  onToggleReasoning,
  copiedCodeKey,
  onCopyCode,
  onCopy,
  onFeedback,
  onSpeak,
  menuOpen,
  onToggleMenu,
  onCloseMenu,
  onFork,
  onQuoteToComposer,
  onOpenFile,
  onOpenChanges,
}: MessageRowProps) {
  const moreWrapRef = useRef<HTMLDivElement>(null)
  useDismissible(menuOpen, [moreWrapRef], onCloseMenu)

  if (message.role === 'user') {
    const first = message.blocks[0]
    const text = first && first.type === 'p' ? first.text : ''
    return (
      <div className="message message--user">
        {message.attachments && message.attachments.length > 0 && (
          <div className="msg-user-attachments">
            {message.attachments.map((name) => (
              <span key={name} className="msg-user-attachment">
                <Paperclip size={11} />
                <span>{name}</span>
              </span>
            ))}
          </div>
        )}
        <div className="user-bubble">
          <p>{text}</p>
        </div>
      </div>
    )
  }

  return (
    <article className="message message--assistant" aria-label="Codex 回复">
      <div className="message-hover-dashes" aria-hidden="true">
        {Array.from({ length: 33 }, (_, i) => (
          <span key={i} />
        ))}
      </div>
      <div className="assistant-content">
        {message.blocks.map((block, index) => {
          const blockKey = `${message.id}-${index}`
          if (block.type === 'p') {
            return <p key={blockKey}>{renderInlineFormatted(block.text)}</p>
          }
          if (block.type === 'ol') {
            return (
              <ol key={blockKey}>
                {block.items.map((item, itemIndex) => (
                  <li key={itemIndex}>{renderInlineFormatted(item)}</li>
                ))}
              </ol>
            )
          }
          if (block.type === 'reasoning') {
            const open = expandedReasoning[blockKey] ?? false
            return (
              <div key={blockKey} className="msg-reasoning">
                <button
                  type="button"
                  className="msg-reasoning__toggle"
                  aria-expanded={open}
                  onClick={() => onToggleReasoning(blockKey)}
                >
                  {open ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                  <span>{block.title}</span>
                </button>
                {open && <p className="msg-reasoning__detail">{block.detail}</p>}
              </div>
            )
          }
          if (block.type === 'code') {
            const codeCopied = copiedCodeKey === blockKey
            return (
              <div key={blockKey} className="msg-code-block">
                <div className="msg-code-block__head">
                  <span>{block.language}</span>
                  <button type="button" onClick={() => onCopyCode(blockKey, block.code)}>
                    {codeCopied ? <Check size={12} /> : <Copy size={12} />}
                    <span>{codeCopied ? '已复制' : '复制'}</span>
                  </button>
                </div>
                <pre><code>{block.code}</code></pre>
              </div>
            )
          }
          if (block.type === 'files') {
            return (
              <div key={blockKey} className="msg-files-row" aria-label="涉及工作区文件">
                {block.files.map((filePath) => (
                  <button
                    key={filePath}
                    type="button"
                    className="msg-file-pill"
                    onClick={() => onOpenFile?.(filePath)}
                  >
                    <FileCode2 size={12} />
                    <span>{filePath}</span>
                  </button>
                ))}
              </div>
            )
          }
          return null
        })}
      </div>

      <div className="message-actions" role="toolbar" aria-label="消息操作">
        <button
          type="button"
          className={`message-action${copied ? ' is-active' : ''}`}
          aria-label="复制消息"
          onClick={onCopy}
        >
          {copied ? <Check size={14} strokeWidth={2} /> : <Copy size={14} strokeWidth={1.65} />}
        </button>

        <button
          type="button"
          className={`message-action${message.feedback === 'up' ? ' is-active' : ''}`}
          aria-label="有帮助"
          aria-pressed={message.feedback === 'up'}
          onClick={() => onFeedback(message.feedback === 'up' ? null : 'up')}
        >
          <ThumbsUp size={14} strokeWidth={1.65} />
        </button>

        <button
          type="button"
          className={`message-action${message.feedback === 'down' ? ' is-active is-down' : ''}`}
          aria-label="需要改进"
          aria-pressed={message.feedback === 'down'}
          onClick={() => onFeedback(message.feedback === 'down' ? null : 'down')}
        >
          <ThumbsDown size={14} strokeWidth={1.65} />
        </button>

        <button
          type="button"
          className={`message-action${speaking ? ' is-active' : ''}`}
          aria-label={speaking ? '停止朗读' : '朗读回复'}
          aria-pressed={speaking}
          onClick={onSpeak}
        >
          {speaking ? <VolumeX size={14} strokeWidth={1.8} /> : <Volume2 size={14} strokeWidth={1.65} />}
        </button>

        <div ref={moreWrapRef} className="message-more-wrap">
          <button
            type="button"
            className={`message-action${menuOpen ? ' is-active' : ''}`}
            aria-label="更多消息操作"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onClick={onToggleMenu}
          >
            <MoreHorizontal size={14} strokeWidth={1.65} />
          </button>

          {menuOpen && (
            <div className="codex-floating-menu message-more-popover" role="menu" aria-label="消息更多操作">
              <button type="button" role="menuitem" className="codex-floating-menu__item" onClick={onFork}>
                <GitFork size={14} />
                <span>从此条分支新对话</span>
              </button>
              <button type="button" role="menuitem" className="codex-floating-menu__item" onClick={onQuoteToComposer}>
                <Quote size={14} />
                <span>引用到输入框追问</span>
              </button>
              <button
                type="button"
                role="menuitem"
                className="codex-floating-menu__item"
                onClick={() => {
                  onCloseMenu()
                  onOpenChanges?.()
                }}
              >
                <FileCode2 size={14} />
                <span>查看关联代码更改</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  )
}
