import {
  Check,
  ChevronRight,
  Circle,
  FileCode2,
  GitBranch,
  Globe,
  Plus,
  Wrench,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { defaultSubagentRuns, defaultThreadSources, type SubagentRun, type ThreadSource } from '../lib/data'

interface RightPanelProps {
  onClose: () => void
  onAction: (message: string) => void
  onOpenChanges?: () => void
  onOpenFile?: (path: string) => void
  onOpenSideChat?: (seedPrompt?: string) => void
  onOpenSubagent?: (subagent: SubagentRun) => void
}

const optionalSources: ThreadSource[] = [
  { id: 'src-vision', name: 'VISION.md', kind: 'file', enabled: true, summary: '产品愿景与工作区设计原则。' },
  { id: 'src-main-ts', name: 'src/main.ts', kind: 'file', enabled: true, summary: '前端入口与状态装配脚本。' },
  { id: 'src-theme-css', name: 'src/theme.css', kind: 'file', enabled: true, summary: '明暗灰度与排版自定义属性。' },
]

export function RightPanel({
  onClose,
  onAction,
  onOpenChanges,
  onOpenFile,
  onOpenSideChat,
  onOpenSubagent,
}: RightPanelProps) {
  const [sources, setSources] = useState<ThreadSource[]>(defaultThreadSources)
  const [showAllSources, setShowAllSources] = useState(false)
  const [addSourceOpen, setAddSourceOpen] = useState(false)
  const [subagentsExpanded, setSubagentsExpanded] = useState(false)

  const visibleSources = showAllSources ? sources : sources.slice(0, 2)

  const toggleSource = (id: string) => {
    setSources((prev) =>
      prev.map((src) => {
        if (src.id !== id) return src
        const next = !src.enabled
        onAction(`${src.name}：${next ? '已启用' : '已停用'}`)
        return { ...src, enabled: next }
      }),
    )
  }

  return (
    <aside className="summary-panel" aria-label="对话摘要与上下文">
      <div className="summary-section">
        <div className="summary-section__head">
          <span>更改</span>
          <button
            type="button"
            className="summary-add"
            aria-label="查看所有文件更改"
            onClick={() => onOpenChanges?.()}
          >
            <Plus size={14} />
          </button>
        </div>
        <button type="button" className="summary-row" onClick={() => onOpenChanges?.()}>
          <GitBranch size={14} />
          <span className="summary-row__label">Northstar · main</span>
          <small style={{ color: 'var(--text-tertiary)', fontSize: 12 }}>2 个文件</small>
        </button>
      </div>

      <div className="summary-section">
        <div className="summary-section__head">
          <span>侧边聊天</span>
        </div>
        <button
          type="button"
          className="summary-row"
          onClick={() => onOpenSideChat?.('离线索引与增量搜索设计')}
        >
          <Circle size={13} className="summary-circle" />
          <span className="summary-row__label">离线索引与增量搜索设计</span>
        </button>
        <button
          type="button"
          className="summary-row"
          onClick={() => onOpenSideChat?.('解释分片索引策略')}
        >
          <Circle size={13} className="summary-circle" />
          <span className="summary-row__label">解释分片索引策略</span>
        </button>
      </div>

      <div className="summary-section">
        <button
          type="button"
          className="summary-section__head summary-section__head--button"
          aria-expanded={subagentsExpanded}
          onClick={() => setSubagentsExpanded((v) => !v)}
        >
          <span>子智能体 · {defaultSubagentRuns.length}</span>
          <ChevronRight
            size={14}
            style={{
              transform: subagentsExpanded ? 'rotate(90deg)' : undefined,
              transition: 'transform 140ms ease',
            }}
          />
        </button>

        {subagentsExpanded && (
          <div className="summary-subagents">
            {defaultSubagentRuns.map((sub) => (
              <button
                key={sub.id}
                type="button"
                className="summary-subagent-row"
                onClick={() => onOpenSubagent?.(sub)}
              >
                <span className="summary-subagent-avatar">{sub.name[0]}</span>
                <span className="summary-row__label">{sub.name} · {sub.role}</span>
                <small>{sub.duration}</small>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="summary-section">
        <div className="summary-section__head" style={{ position: 'relative' }}>
          <span>来源</span>
          <button
            type="button"
            className="summary-add"
            aria-label="添加上下文来源"
            aria-expanded={addSourceOpen}
            onClick={() => setAddSourceOpen((o) => !o)}
          >
            <Plus size={14} />
          </button>

          {addSourceOpen && (
            <div className="codex-floating-menu summary-add-menu" role="menu">
              {optionalSources.map((candidate) => {
                const exists = sources.some((s) => s.id === candidate.id)
                return (
                  <button
                    key={candidate.id}
                    type="button"
                    role="menuitem"
                    disabled={exists}
                    className="codex-floating-menu__item"
                    onClick={() => {
                      setSources((prev) => [...prev, candidate])
                      setShowAllSources(true)
                      setAddSourceOpen(false)
                      onAction(`已添加来源「${candidate.name}」`)
                    }}
                  >
                    <FileCode2 size={13} />
                    <span>{candidate.name}</span>
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {visibleSources.map((src) => (
          <button
            key={src.id}
            type="button"
            className="summary-row"
            onClick={() => {
              if (src.kind === 'file' && onOpenFile) {
                onOpenFile(src.name)
              } else {
                toggleSource(src.id)
              }
            }}
          >
            {src.kind === 'web' ? <Globe size={14} /> : src.kind === 'file' ? <FileCode2 size={14} /> : <Wrench size={14} />}
            <span className="summary-row__label">{src.name}</span>
            {src.enabled && <Check size={13} />}
          </button>
        ))}

        <button
          type="button"
          className="summary-show-all"
          onClick={() => setShowAllSources((v) => !v)}
        >
          {showAllSources ? '收起' : '查看全部'}
        </button>
      </div>

      <button type="button" className="summary-close" aria-label="收起摘要" onClick={onClose}>
        <X size={13} />
      </button>
    </aside>
  )
}
