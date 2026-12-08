import { useEffect, useRef } from 'react'
import { ArrowLeft } from 'lucide-react'
import { getLibraryDraft, type LibraryDraft, type LibraryItem } from '../lib/library-workspace'
import { WorkspaceMarkdown, WorkspacePage, WorkspaceSlides } from './WorkspaceArtifacts'

export function LibraryDraftPreview({ draft }: { draft: LibraryDraft }) {
  switch (draft.kind) {
    case 'page': return draft.body.trim() ? <WorkspaceMarkdown content={draft.body} /> : <p>空白页面</p>
    case 'slide': return (
      <div>
        <strong>{draft.slides[0].title || '未命名幻灯片'}</strong>
        {draft.slides[0].body && <p>{draft.slides[0].body}</p>}
        <small>{draft.slides.length} 张幻灯片</small>
      </div>
    )
    case 'sheet': return <LibraryTable draft={draft} />
    case 'image': return <p className="library-document-brief">{draft.brief}</p>
  }
}

export function LibraryDocument({ doc, onBack, onEdit, onAction }: {
  doc: LibraryItem
  onBack: () => void
  onEdit: (title: string, draft: LibraryDraft) => void
  onAction?: (message: string) => void
}) {
  const heading = useRef<HTMLHeadingElement>(null)
  const draft = getLibraryDraft(doc)

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }))
    return () => window.cancelAnimationFrame(frame)
  }, [doc.id])

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text)
      onAction?.('已复制 Markdown')
    } catch {
      onAction?.('无法写入剪贴板，请检查浏览器权限。')
    }
  }

  return (
    <section className="library-document" aria-label="资料详情">
      <header className="library-document-header">
        <button type="button" className="entry-icon-button" aria-label="返回资料列表" onClick={onBack}><ArrowLeft size={17} aria-hidden="true" /></button>
        <h1 tabIndex={-1} ref={heading}>{doc.title.trim() || '未命名资料'}</h1>
      </header>
      {draft?.kind === 'page' && <WorkspacePage draft={{ ...draft, title: doc.title }} onChange={({ title, body, preview }) => onEdit(title, { kind: 'page', body, preview })} onCopy={(text) => void copy(text)} />}
      {draft?.kind === 'slide' && <WorkspaceSlides key={doc.id} deck={{ ...draft, title: doc.title }} onChange={({ title, slides, index }) => onEdit(title, { kind: 'slide', slides, index })} />}
      {draft?.kind === 'sheet' && <div className="library-document-panel">
        <LibraryTable draft={draft} onChange={(rows) => onEdit(doc.title, { ...draft, rows })} />
      </div>}
      {draft?.kind === 'image' && <div className="library-document-panel library-image-brief">
        <label>图像简报<textarea rows={8} value={draft.brief} onChange={(event) => onEdit(doc.title, { ...draft, brief: event.currentTarget.value })} /></label>
      </div>}
      {!draft && <div className="library-document-panel"><dl><dt>站点状态</dt><dd>{doc.meta}</dd></dl></div>}
    </section>
  )
}

function LibraryTable({ draft, onChange }: {
  draft: Extract<LibraryDraft, { kind: 'sheet' }>
  onChange?: (rows: string[][]) => void
}) {
  return (
    <div className="library-template-table" role="region" aria-label="表格内容" tabIndex={0}>
      <table>
        <thead><tr>{draft.columns.map((column) => <th key={column} scope="col">{column}</th>)}</tr></thead>
        <tbody>
          {draft.rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {draft.columns.map((column, columnIndex) => (
                <td key={column}>
                  {onChange ? <input aria-label={`第 ${rowIndex + 1} 行 ${column}`} value={row[columnIndex] ?? ''} onChange={(event) => {
                    const value = event.currentTarget.value
                    onChange(draft.rows.map((cells, index) => index === rowIndex ? cells.map((cell, offset) => offset === columnIndex ? value : cell) : cells))
                  }} /> : row[columnIndex]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
