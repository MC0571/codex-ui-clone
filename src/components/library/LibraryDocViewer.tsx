import { useState } from 'react'
import type { LibraryDraft, LibraryItem } from '../../lib/library-workspace'
import { LibraryDetailComposer } from './LibraryDetailComposer'
import { LibraryDetailTopbar } from './LibraryDetailTopbar'

interface LibraryDocViewerProps {
  doc: LibraryItem
  draft: Extract<LibraryDraft, { kind: 'doc' }>
  onBack: () => void
  onRename?: () => void
  onToggleFavorite?: () => void
  onDelete?: () => void
  onContinueInChat?: (prompt: string) => void
  onAction?: (message: string) => void
}

/**
 * Renders PDF / DOCX artifacts as realistic paginated specification sheets with zoom, download, share, and bottom composer.
 */
export function LibraryDocViewer({
  doc,
  draft,
  onBack,
  onRename,
  onToggleFavorite,
  onDelete,
  onContinueInChat,
  onAction,
}: LibraryDocViewerProps) {
  const [zoom, setZoom] = useState(100)

  function downloadDocument() {
    const content = [
      `${doc.title}`,
      `${draft.subtitle}`,
      '',
      draft.summary,
      '',
      ...draft.specs.map(([k, v]) => `${k}: ${v}`),
      '',
      ...draft.sections.flatMap((section) => [
        `## ${section.heading}`,
        section.body,
        ...(section.items?.map((item) => `- ${item}`) ?? []),
        '',
      ]),
    ].join('\n')
    const url = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `${doc.title.replace(/\.[^.]+$/, '')}.txt`
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    onAction?.(`已下载：${doc.title}`)
  }

  return (
    <section className="lib-detail-shell" aria-label="文档预览">
      <LibraryDetailTopbar
        doc={doc}
        onBack={onBack}
        zoom={zoom}
        onZoomChange={setZoom}
        onDownload={downloadDocument}
        onRename={onRename}
        onToggleFavorite={onToggleFavorite}
        onDelete={onDelete}
        onAction={onAction}
      />

      <div className="lib-doc-stage">
        <article
          className="lib-doc-sheet"
          style={{ width: `min(${Math.round((1140 * zoom) / 100)}px, 100%)` }}
        >
          <div
            className="lib-doc-sheet__brand"
            style={{ borderBottomColor: draft.fileExt === 'docx' ? '#2563eb' : '#dc2626' }}
          >
            <span className={`lib-doc-sheet__badge${draft.fileExt === 'docx' ? ' is-docx' : ''}`}>
              Northstar Docs · {draft.fileExt.toUpperCase()}
            </span>
            <span className="lib-doc-sheet__meta">{doc.sizeLabel ?? '640 KB'} · {doc.meta}</span>
          </div>

          <h1>{doc.title}</h1>
          <p className="lib-doc-sheet__subtitle">{draft.subtitle}</p>
          <p className="lib-doc-sheet__summary">{draft.summary}</p>

          <dl className="lib-doc-spec-grid">
            {draft.specs.map(([label, value]) => (
              <div className="lib-doc-spec-row" key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>

          {draft.sections.map((section) => (
            <section className="lib-doc-section" key={section.heading}>
              <h2>{section.heading}</h2>
              <p>{section.body}</p>
              {section.items && (
                <ul>
                  {section.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          <footer className="lib-doc-sheet__footer">
            <span>Northstar Engineering Specification</span>
            <span>第 1 页 · 仅本地演示</span>
          </footer>
        </article>
      </div>

      <LibraryDetailComposer
        contextTitle={doc.title}
        contextKindLabel={draft.fileExt.toUpperCase()}
        onContinueInChat={onContinueInChat}
        onAction={onAction}
      />
    </section>
  )
}
