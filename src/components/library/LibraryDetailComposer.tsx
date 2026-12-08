import { useState, type FormEvent } from 'react'
import { ArrowUp, Maximize2, Mic, Minus, Plus, SlidersHorizontal, Sparkles, X } from 'lucide-react'

interface LibraryDetailComposerProps {
  contextTitle: string
  contextKindLabel?: string
  seedPrompt?: string
  onSeedConsumed?: () => void
  onContinueInChat?: (prompt: string) => void
  onAction?: (message: string) => void
}

/**
 * Floating bottom "新聊天 / 随心输入" composer matching native Codex detail workspaces.
 */
export function LibraryDetailComposer({
  contextTitle,
  contextKindLabel = '资料',
  seedPrompt,
  onSeedConsumed,
  onContinueInChat,
  onAction,
}: LibraryDetailComposerProps) {
  const [input, setInput] = useState('')
  const [collapsed, setCollapsed] = useState(false)
  const [lastExchange, setLastExchange] = useState<{ prompt: string; reply: string } | null>(null)

  const resolvedValue = seedPrompt !== undefined && seedPrompt !== '' ? seedPrompt : input

  function handleChange(next: string) {
    if (seedPrompt) onSeedConsumed?.()
    setInput(next)
  }

  function submit(event?: FormEvent) {
    event?.preventDefault()
    const trimmed = resolvedValue.trim()
    if (!trimmed) return
    if (seedPrompt) onSeedConsumed?.()
    setInput('')
    setLastExchange({
      prompt: trimmed,
      reply: `已读取「${contextTitle}」（${contextKindLabel}）的上下文：围绕「${trimmed}」，建议先核对关键指标与结构依赖，再决定是否同步到主对话中继续展开修改。`,
    })
  }

  if (collapsed) {
    return (
      <div className="lib-detail-composer-anchor">
        <button
          type="button"
          className="lib-detail-composer-pill"
          onClick={() => setCollapsed(false)}
          aria-label="展开新聊天输入框"
        >
          <Sparkles size={14} strokeWidth={1.7} aria-hidden="true" />
          <span>新聊天 · {contextTitle}</span>
          <Maximize2 size={13} strokeWidth={1.7} aria-hidden="true" />
        </button>
      </div>
    )
  }

  return (
    <div className="lib-detail-composer-anchor">
      {lastExchange && (
        <div className="lib-detail-composer-reply popover-card" role="status">
          <div className="lib-detail-composer-reply__head">
            <span className="lib-detail-composer-reply__title">
              <Sparkles size={13} strokeWidth={1.8} aria-hidden="true" />
              针对「{contextTitle}」的快速回答
            </span>
            <div className="lib-detail-composer-reply__actions">
              {onContinueInChat && (
                <button
                  type="button"
                  className="lib-detail-composer-reply__continue"
                  onClick={() => {
                    onContinueInChat(`围绕${contextKindLabel}「${contextTitle}」：${lastExchange.prompt}`)
                    setLastExchange(null)
                  }}
                >
                  在主对话中继续
                </button>
              )}
              <button
                type="button"
                className="entry-icon-button"
                aria-label="关闭快速回答"
                onClick={() => setLastExchange(null)}
              >
                <X size={13} aria-hidden="true" />
              </button>
            </div>
          </div>
          <p className="lib-detail-composer-reply__prompt">{lastExchange.prompt}</p>
          <p className="lib-detail-composer-reply__body">{lastExchange.reply}</p>
        </div>
      )}

      <form className="lib-detail-composer" onSubmit={submit} aria-label="针对当前资料发起新聊天">
        <div className="lib-detail-composer__head">
          <button
            type="button"
            className="lib-detail-composer__collapse"
            aria-label="收起新聊天框"
            onClick={() => setCollapsed(true)}
          >
            <Minus size={14} strokeWidth={1.7} aria-hidden="true" />
          </button>
          <span className="lib-detail-composer__label">新聊天</span>
          <span className="lib-detail-composer__ctx">{contextTitle}</span>
        </div>

        <div className="lib-detail-composer__body">
          <button
            type="button"
            className="lib-detail-composer__tool"
            aria-label="添加上下文或附件"
            onClick={() => onAction?.(`已自动关联「${contextTitle}」作为上下文`)}
          >
            <Plus size={16} strokeWidth={1.7} aria-hidden="true" />
          </button>

          <input
            type="text"
            className="lib-detail-composer__input"
            value={resolvedValue}
            placeholder="随心输入"
            aria-label="随心输入"
            onChange={(event) => handleChange(event.currentTarget.value)}
          />

          <div className="lib-detail-composer__right">
            <button
              type="button"
              className="lib-detail-composer__tool"
              aria-label="上下文与推理选项"
              onClick={() => onAction?.('当前为本地文档上下文模式')}
            >
              <SlidersHorizontal size={15} strokeWidth={1.7} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="lib-detail-composer__tool"
              aria-label="语音输入"
              onClick={() => handleChange(`总结「${contextTitle}」的核心要点与待办事项`)}
            >
              <Mic size={15} strokeWidth={1.7} aria-hidden="true" />
            </button>
            <button
              type="submit"
              className={`lib-detail-composer__send${resolvedValue.trim() ? ' is-ready' : ''}`}
              aria-label="发送问题"
              disabled={!resolvedValue.trim()}
            >
              <ArrowUp size={15} strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}
