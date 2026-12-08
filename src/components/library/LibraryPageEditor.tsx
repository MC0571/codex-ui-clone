import { useState } from 'react'
import { ChevronRight, Folder, GripVertical, Image as ImageIcon, Pencil, Plus, Table2, Type } from 'lucide-react'
import type { LibraryDraft, LibraryItem } from '../../lib/library-workspace'
import { LibraryDetailComposer } from './LibraryDetailComposer'
import { LibraryDetailTopbar } from './LibraryDetailTopbar'

interface LibraryPageEditorProps {
  doc: LibraryItem
  draft: Extract<LibraryDraft, { kind: 'page' }>
  onBack: () => void
  onEdit: (title: string, draft: LibraryDraft) => void
  onRename?: () => void
  onToggleFavorite?: () => void
  onDelete?: () => void
  onOpenSpace?: (spaceId: string) => void
  onContinueInChat?: (prompt: string) => void
  onAction?: (message: string) => void
}

/**
 * Renders the 803px borderless rich document editor with block handles, breadcrumb, topbar tools, and bottom composer.
 */
export function LibraryPageEditor({
  doc,
  draft,
  onBack,
  onEdit,
  onRename,
  onToggleFavorite,
  onDelete,
  onOpenSpace,
  onContinueInChat,
  onAction,
}: LibraryPageEditorProps) {
  const [sourceMode, setSourceMode] = useState(false)

  const blocks = draft.body
    .split('\n')
    .map((line, index) => ({ id: `blk-${index}`, line }))
    .filter((entry) => entry.line.trim() !== '')

  function appendSnippet(snippet: string, label: string) {
    const nextBody = draft.body.trim() ? `${draft.body.trimEnd()}\n\n${snippet}` : snippet
    onEdit(doc.title, { ...draft, body: nextBody })
    onAction?.(`已插入${label}`)
  }

  function downloadMarkdown() {
    const text = `# ${doc.title}\n\n${draft.body}`
    const url = URL.createObjectURL(new Blob([text], { type: 'text/markdown;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `${(doc.title || 'page').replace(/\.[^.]+$/, '')}.md`
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    onAction?.(`已下载 Markdown：${doc.title}`)
  }

  const crumbItems = doc.breadcrumb ?? (doc.spaceName ? [doc.spaceName, doc.title] : undefined)

  return (
    <section className="lib-detail-shell" aria-label="页面详情">
      <LibraryDetailTopbar
        doc={doc}
        onBack={onBack}
        onDownload={downloadMarkdown}
        onRename={onRename}
        onToggleFavorite={onToggleFavorite}
        onDelete={onDelete}
        onAction={onAction}
        tools={
          <>
            <button
              type="button"
              className="lib-detail-tool-btn"
              onClick={() => appendSnippet('## 新增小节\n\n在此补充要点说明。', '文本段落')}
            >
              <Type size={14} aria-hidden="true" />
              <span>文本</span>
            </button>
            <button
              type="button"
              className="lib-detail-tool-btn"
              onClick={() => appendSnippet('![示意图占位](northstar-diagram.svg)', '图像占位')}
            >
              <ImageIcon size={14} aria-hidden="true" />
              <span>图像</span>
            </button>
            <button
              type="button"
              className="lib-detail-tool-btn"
              onClick={() => appendSnippet('| 维度 | 基线 | 当前状态 |\n| --- | --- | --- |\n| 延迟 | 25ms | 14ms |', '表格')}
            >
              <Table2 size={14} aria-hidden="true" />
              <span>表格</span>
            </button>
            <button
              type="button"
              className="lib-detail-tool-btn"
              onClick={() => appendSnippet('- 待核对：确认模块边界与验收标准。', '待办条目')}
            >
              <Plus size={14} aria-hidden="true" />
              <span>插入</span>
            </button>
            <button
              type="button"
              className={`lib-detail-tool-btn${sourceMode ? ' is-active' : ''}`}
              aria-pressed={sourceMode}
              onClick={() => setSourceMode((v) => !v)}
            >
              <Pencil size={13} aria-hidden="true" />
              <span>{sourceMode ? '完成编辑' : '源码'}</span>
            </button>
          </>
        }
      />

      <div className="lib-page-scroll">
        <div className="lib-page-canvas">
          <input
            type="text"
            className="lib-page-title-input"
            value={doc.title}
            placeholder="未命名页面"
            aria-label="页面标题"
            onChange={(event) => onEdit(event.currentTarget.value, draft)}
          />

          {crumbItems && (
            <nav className="lib-page-breadcrumb" aria-label="所属资料空间">
              <span>位于</span>
              {crumbItems.map((segment, index) => (
                <span key={`${segment}-${index}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  {index > 0 && <ChevronRight size={13} aria-hidden="true" />}
                  {index === 0 && doc.spaceId && onOpenSpace ? (
                    <button
                      type="button"
                      className="lib-page-breadcrumb__link"
                      onClick={() => onOpenSpace(doc.spaceId!)}
                    >
                      <Folder size={13} aria-hidden="true" />
                      <span>{segment}</span>
                    </button>
                  ) : (
                    <span>{segment}</span>
                  )}
                </span>
              ))}
            </nav>
          )}

          {sourceMode ? (
            <textarea
              className="lib-page-editor-raw"
              value={draft.body}
              aria-label="页面 Markdown 正文"
              onChange={(event) => onEdit(doc.title, { ...draft, body: event.currentTarget.value })}
            />
          ) : (
            <div className="lib-page-blocks">
              {blocks.length === 0 ? (
                <p style={{ color: 'var(--text-tertiary)', fontSize: 14 }}>
                  空白页面：点击上方「文本 / 图像 / 表格 / 源码」开始编写，或在下方发起新聊天。
                </p>
              ) : (
                blocks.map(({ id, line }) => (
                  <div className="lib-page-block" key={id}>
                    <span className="lib-page-block__grip" aria-hidden="true">
                      <GripVertical size={14} />
                    </span>
                    <div className="lib-page-block__content">
                      {line.startsWith('## ') ? (
                        <h2>{line.slice(3)}</h2>
                      ) : line.startsWith('### ') ? (
                        <h3>{line.slice(4)}</h3>
                      ) : line.startsWith('- ') ? (
                        <div className="lib-page-block__bullet">
                          <span>•</span>
                          <span>{line.slice(2)}</span>
                        </div>
                      ) : (
                        <p>{line}</p>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        <div className="lib-page-toc-ticks" aria-hidden="true">
          <span style={{ width: 16 }} />
          <span style={{ width: 10 }} />
          <span style={{ width: 14 }} />
          <span style={{ width: 10 }} />
          <span style={{ width: 16 }} />
        </div>
      </div>

      <LibraryDetailComposer
        contextTitle={doc.title.trim() || '未命名页面'}
        contextKindLabel="页面"
        onContinueInChat={onContinueInChat}
        onAction={onAction}
      />
    </section>
  )
}
