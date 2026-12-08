import { useState } from 'react'
import { SlidersHorizontal, X } from 'lucide-react'
import type { LibraryDraft, LibraryItem } from '../../lib/library-workspace'
import { LibraryDetailComposer } from './LibraryDetailComposer'
import { LibraryDetailTopbar } from './LibraryDetailTopbar'

interface LibraryImageViewerProps {
  doc: LibraryItem
  draft: Extract<LibraryDraft, { kind: 'image' }>
  onBack: () => void
  onEdit: (title: string, draft: LibraryDraft) => void
  onRename?: () => void
  onToggleFavorite?: () => void
  onDelete?: () => void
  onContinueInChat?: (prompt: string) => void
  onAction?: (message: string) => void
}

function RenderedImageSvg({ variant, title }: { variant?: string; title: string }) {
  if (variant === 'poster') {
    return (
      <svg viewBox="0 0 920 540" width="100%" role="img" aria-label={title}>
        <rect width="920" height="540" rx="14" fill="#fafafa" />
        <rect x="44" y="42" width="832" height="456" rx="12" fill="#ffffff" stroke="#e5e7eb" strokeWidth="2" />
        <text x="84" y="128" fontSize="34" fontWeight="700" fill="#18181b" fontFamily="system-ui, sans-serif">
          Northstar Open Engineering Day
        </text>
        <text x="84" y="168" fontSize="18" fill="#52525b" fontFamily="system-ui, sans-serif">
          离线索引引擎架构分享 · 现场演示 · 工具链开放日
        </text>
        <rect x="84" y="210" width="460" height="230" rx="12" fill="#f4f4f5" />
        <circle cx="220" cy="325" r="72" fill="#2563eb" opacity="0.16" />
        <circle cx="340" cy="325" r="56" fill="#10b981" opacity="0.22" />
        <path d="M130 375 L220 275 L310 330 L420 245 L490 295" fill="none" stroke="#18181b" strokeWidth="4" strokeLinecap="round" />
        <rect x="580" y="210" width="250" height="230" rx="12" fill="#18181b" />
        <text x="612" y="266" fontSize="18" fontWeight="600" fill="#ffffff" fontFamily="system-ui, sans-serif">SCHEDULE</text>
        <text x="612" y="308" fontSize="15" fill="#d4d4d8" fontFamily="system-ui, sans-serif">14:00  增量索引器拆解</text>
        <text x="612" y="344" fontSize="15" fill="#d4d4d8" fontFamily="system-ui, sans-serif">15:00  本地工作台体验</text>
        <text x="612" y="380" fontSize="15" fill="#d4d4d8" fontFamily="system-ui, sans-serif">16:00  自由交流与问答</text>
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 920 540" width="100%" role="img" aria-label={title}>
      <rect width="920" height="540" rx="12" fill="#ffffff" />
      <text x="460" y="48" textAnchor="middle" fontSize="24" fontWeight="700" fill="#18181b" fontFamily="system-ui, sans-serif">
        {title || '增量索引吞吐量对比：分片指纹如何降低重建延迟'}
      </text>

      {/* Grid lines */}
      {[120, 185, 250, 315, 380, 445].map((y, idx) => (
        <g key={y}>
          <line x1="92" y1={y} x2="860" y2={y} stroke="#e5e7eb" strokeWidth="1" />
          <text x="76" y={y + 4} textAnchor="end" fontSize="12" fill="#71717a" fontFamily="system-ui, sans-serif">
            {(5 - idx) * 20}
          </text>
        </g>
      ))}
      <line x1="92" y1="95" x2="92" y2="445" stroke="#3f3f46" strokeWidth="1.5" />
      <line x1="92" y1="445" x2="860" y2="445" stroke="#3f3f46" strokeWidth="1.5" />

      {/* X axis labels */}
      {['2k', '4k', '6k', '8k', '10k', '12k'].map((label, idx) => (
        <text key={label} x={156 + idx * 128} y="470" textAnchor="middle" fontSize="12" fill="#52525b" fontFamily="system-ui, sans-serif">
          {label} 文档
        </text>
      ))}

      {/* Step area bars representing incremental slice costs */}
      {[395, 368, 336, 302, 268, 232, 198, 166, 144, 128].map((yVal, idx) => (
        <rect
          key={idx}
          x={94 + idx * 76}
          y={yVal}
          width="74"
          height={445 - yVal}
          fill="#d9a87c"
          opacity="0.72"
          stroke="#b07d52"
          strokeWidth="1"
        />
      ))}

      {/* Reference curves */}
      <path d="M 92 442 Q 420 265 856 116" fill="none" stroke="#0f62a4" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M 92 442 Q 420 265 856 116 L 856 445 L 92 445 Z" fill="#3b82f6" opacity="0.14" />

      {/* Annotations */}
      <text x="200" y="185" fontSize="14.5" fontWeight="600" fill="#18181b" fontFamily="system-ui, sans-serif">
        每个分片窗口仅重算变更节点
      </text>
      <path d="M 310 198 L 380 286" stroke="#18181b" strokeWidth="1.5" />
      <polygon points="380,286 372,281 378,275" fill="#18181b" />

      <rect x="576" y="305" width="214" height="66" rx="8" fill="#ffffff" stroke="#e4e4e7" />
      <text x="683" y="334" textAnchor="middle" fontSize="15" fontWeight="700" fill="#18181b" fontFamily="system-ui, sans-serif">
        累计耗时 = 18.4 ms
      </text>
      <text x="683" y="356" textAnchor="middle" fontSize="12.5" fill="#52525b" fontFamily="system-ui, sans-serif">
        较全量扫描下降 78%
      </text>

      {/* Legend */}
      <line x1="120" y1="508" x2="152" y2="508" stroke="#0f62a4" strokeWidth="3.5" />
      <text x="160" y="512" fontSize="12.5" fill="#3f3f46" fontFamily="system-ui, sans-serif">增量分片平均耗时曲线</text>
      <rect x="340" y="500" width="20" height="12" fill="#d9a87c" opacity="0.8" />
      <text x="368" y="512" fontSize="12.5" fill="#3f3f46" fontFamily="system-ui, sans-serif">单轮局部索引开销分布</text>
    </svg>
  )
}

/**
 * Native-style Image viewer filling the main workspace, with zoom, download, share, optional brief drawer, and bottom composer.
 */
export function LibraryImageViewer({
  doc,
  draft,
  onBack,
  onEdit,
  onRename,
  onToggleFavorite,
  onDelete,
  onContinueInChat,
  onAction,
}: LibraryImageViewerProps) {
  const [zoom, setZoom] = useState(100)
  const [briefOpen, setBriefOpen] = useState(false)

  function downloadSvgImage() {
    const svgText = `<svg xmlns="http://www.w3.org/2000/svg" width="920" height="540"><rect width="920" height="540" fill="#fff"/><text x="460" y="270" text-anchor="middle" font-size="24" font-family="sans-serif">${doc.title}</text></svg>`
    const url = URL.createObjectURL(new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `${(doc.title || 'image').replace(/\.[^.]+$/, '')}.svg`
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    onAction?.(`已下载图像：${doc.title}`)
  }

  return (
    <section className="lib-detail-shell" aria-label="图像查看器">
      <LibraryDetailTopbar
        doc={doc}
        onBack={onBack}
        zoom={zoom}
        onZoomChange={setZoom}
        onDownload={downloadSvgImage}
        onRename={onRename}
        onToggleFavorite={onToggleFavorite}
        onDelete={onDelete}
        onAction={onAction}
        extraRight={
          <button
            type="button"
            className={`lib-detail-tool-btn lib-detail-tool-btn--compact-label${briefOpen ? ' is-active' : ''}`}
            aria-label="编辑提示词"
            title="编辑提示词"
            aria-pressed={briefOpen}
            onClick={() => setBriefOpen((v) => !v)}
          >
            <SlidersHorizontal size={13} aria-hidden="true" />
            <span>编辑提示词</span>
          </button>
        }
      />

      <div className="lib-image-stage">
        <div
          className="lib-image-frame"
          style={{ width: `min(${Math.round((1180 * zoom) / 100)}px, 100%)` }}
        >
          <RenderedImageSvg variant={draft.variant} title={doc.title} />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-tertiary)' }}>
            <span>{draft.caption ?? doc.title}</span>
            <span>{draft.widthLabel ?? '1320 × 760 px'}</span>
          </div>
        </div>

        {briefOpen && (
          <aside className="lib-image-brief-drawer" aria-label="图像生成简报">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <strong style={{ fontSize: 13 }}>图像简报</strong>
              <button type="button" className="entry-icon-button" aria-label="关闭简报面板" onClick={() => setBriefOpen(false)}>
                <X size={14} aria-hidden="true" />
              </button>
            </div>
            <textarea
              rows={6}
              value={draft.brief}
              aria-label="图像简报"
              onChange={(event) => onEdit(doc.title, { ...draft, brief: event.currentTarget.value })}
            />
          </aside>
        )}
      </div>

      <LibraryDetailComposer
        contextTitle={doc.title}
        contextKindLabel="图像"
        onContinueInChat={onContinueInChat}
        onAction={onAction}
      />
    </section>
  )
}
