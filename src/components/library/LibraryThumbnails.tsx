import { FileSpreadsheet, FileText, Globe2, Image as ImageIcon, Presentation } from 'lucide-react'
import type { LibraryItem } from '../../lib/library-workspace'

/**
 * 3-color Google Drive emblem matching native Codex sidebar & collection rows.
 */
export function GoogleDriveLogo({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#FBBC05" d="M8.8 3.5h6.4l6.3 11H15l-6.2-11Z" />
      <path fill="#0F9D58" d="M2.5 14.5 8.8 3.5 12 9.1 5.7 20.1 2.5 14.5Z" />
      <path fill="#4285F4" d="M5.7 20.1 8.9 14.5h12.6l-3.2 5.6H5.7Z" />
    </svg>
  )
}

export function LibraryFileIcon({ kind, size = 18 }: { kind: string; size?: number }) {
  if (kind === 'sheet') return <FileSpreadsheet size={size} strokeWidth={1.5} color="#17804a" />
  if (kind === 'slide') return <Presentation size={size} strokeWidth={1.5} color="#e25b3d" />
  if (kind === 'image') return <ImageIcon size={size} strokeWidth={1.5} color="#7a4bd6" />
  if (kind === 'page') return <FileText size={size} strokeWidth={1.5} color="#5b5bd6" />
  if (kind === 'site') return <Globe2 size={size} strokeWidth={1.5} color="#1b8ddb" />
  return <FileText size={size} strokeWidth={1.5} color="#3569d4" />
}

/**
 * 44x44 content-aware thumbnail for list rows, replacing plain 32x32 linear icons.
 */
export function LibraryMiniThumb({ doc }: { doc: LibraryItem }) {
  const ext = doc.fileExt ?? (doc.title.toLowerCase().endsWith('.pdf') ? 'pdf' : doc.title.toLowerCase().endsWith('.docx') ? 'docx' : undefined)

  if (doc.kind === 'slide') {
    return (
      <div className="lib-mini-thumb lib-mini-thumb--slide" aria-hidden="true">
        <span className="lib-mini-thumb__bar" />
        <span className="lib-mini-thumb__title">{doc.title}</span>
        <span className="lib-mini-thumb__cols"><i /><i /></span>
      </div>
    )
  }

  if (doc.kind === 'image') {
    return (
      <div className="lib-mini-thumb lib-mini-thumb--image" aria-hidden="true">
        <svg viewBox="0 0 40 32" width="38" height="30">
          <rect width="40" height="32" rx="3" fill="#faf5ff" />
          <path d="M3 26 L12 16 L20 21 L29 10 L37 16 L37 29 L3 29 Z" fill="#d9a87c" opacity="0.8" />
          <path d="M3 26 Q 18 17 37 8" fill="none" stroke="#0f62a4" strokeWidth="2" />
        </svg>
      </div>
    )
  }

  if (doc.kind === 'sheet') {
    return (
      <div className="lib-mini-thumb lib-mini-thumb--sheet" aria-hidden="true">
        <span className="lib-mini-thumb__badge is-xlsx">XLS</span>
        <span className="lib-mini-thumb__grid"><i /><i /><i /><i /></span>
      </div>
    )
  }

  if (doc.kind === 'site') {
    return (
      <div className="lib-mini-thumb lib-mini-thumb--site" aria-hidden="true">
        <span className="lib-mini-thumb__site-dots"><i /><i /><i /></span>
        <span className="lib-mini-thumb__site-hero" />
      </div>
    )
  }

  if (ext === 'pdf' || ext === 'docx') {
    return (
      <div className="lib-mini-thumb lib-mini-thumb--doc" aria-hidden="true">
        <span className={`lib-mini-thumb__badge ${ext === 'pdf' ? 'is-pdf' : 'is-docx'}`}>
          {ext === 'pdf' ? 'PDF' : 'DOC'}
        </span>
        <span className="lib-mini-thumb__lines"><i /><i /></span>
      </div>
    )
  }

  return (
    <div className="lib-mini-thumb lib-mini-thumb--page" aria-hidden="true">
      <span className="lib-mini-thumb__page-head">{doc.title.slice(0, 6)}</span>
      <span className="lib-mini-thumb__lines"><i /><i /><i /></span>
    </div>
  )
}

/**
 * Rich per-item preview card for 4-column Grid View (296x212 borderless preview).
 */
export function LibraryGridThumb({ doc }: { doc: LibraryItem }) {
  if (doc.kind === 'site') {
    return (
      <div className="library-grid-thumb library-grid-thumb--site">
        <div className="library-grid-thumb__browser">
          <span className="library-grid-thumb__dots" aria-hidden="true"><i /><i /><i /></span>
          <span className="library-grid-thumb__url">{doc.url ?? doc.title}</span>
        </div>
        <div className="library-grid-thumb__hero-card">
          <strong>{doc.title}</strong>
          <small>{doc.excerpt ?? doc.meta}</small>
        </div>
        <div className="library-grid-thumb__mini-grid" aria-hidden="true">
          <span /><span /><span />
        </div>
      </div>
    )
  }

  if (doc.kind === 'sheet') {
    return (
      <div className="library-grid-thumb library-grid-thumb--sheet">
        <div className="library-grid-thumb__doc-head">
          <LibraryFileIcon kind={doc.kind} size={15} />
          <span>{doc.title}</span>
        </div>
        <div className="library-grid-thumb__chart" aria-hidden="true">
          <span style={{ height: '42%' }} />
          <span style={{ height: '74%' }} />
          <span style={{ height: '58%' }} />
          <span style={{ height: '90%' }} />
          <span style={{ height: '66%' }} />
        </div>
        <div className="library-grid-thumb__table" aria-hidden="true">
          <span /><span /><span /><span /><span /><span />
        </div>
      </div>
    )
  }

  if (doc.kind === 'slide') {
    return (
      <div className="library-grid-thumb library-grid-thumb--slide">
        <div className="library-grid-thumb__slide-canvas">
          <strong>{doc.title}</strong>
          <div className="library-grid-thumb__slide-cols" aria-hidden="true">
            <span />
            <span />
          </div>
        </div>
        <span className="library-grid-thumb__meta">{doc.excerpt ?? doc.meta}</span>
      </div>
    )
  }

  if (doc.kind === 'image') {
    return (
      <div className="library-grid-thumb library-grid-thumb--image">
        <div className="library-grid-thumb__art" aria-hidden="true">
          <svg viewBox="0 0 180 100" width="100%" height="100%">
            <rect width="180" height="100" rx="6" fill="#ffffff" />
            <line x1="16" y1="84" x2="168" y2="84" stroke="#cbd5e1" strokeWidth="1" />
            <rect x="20" y="62" width="22" height="22" fill="#d9a87c" opacity="0.7" />
            <rect x="46" y="48" width="22" height="36" fill="#d9a87c" opacity="0.7" />
            <rect x="72" y="34" width="22" height="50" fill="#d9a87c" opacity="0.7" />
            <rect x="98" y="24" width="22" height="60" fill="#d9a87c" opacity="0.7" />
            <rect x="124" y="16" width="22" height="68" fill="#d9a87c" opacity="0.7" />
            <path d="M 18 80 Q 86 44 162 14" fill="none" stroke="#0f62a4" strokeWidth="2.5" />
          </svg>
        </div>
        <span className="library-grid-thumb__meta">{doc.meta} · {doc.owner}</span>
      </div>
    )
  }

  return (
    <div className="library-grid-thumb library-grid-thumb--doc">
      <div className="library-grid-thumb__doc-head">
        <LibraryFileIcon kind={doc.kind} size={15} />
        <span>{doc.title}</span>
      </div>
      <div className="library-grid-thumb__doc-body">
        <p className="library-grid-thumb__doc-title">{doc.title.replace(/\.[^.]+$/, '')}</p>
        <p className="library-grid-thumb__doc-excerpt">
          {doc.excerpt ?? '包含结构化摘要、上下文引用与下一步校验事项，单击即可打开完整编辑工作区。'}
        </p>
      </div>
      <span className="library-grid-thumb__meta">
        {doc.spaceName ? `${doc.spaceName} · ${doc.meta}` : `${doc.meta} · ${doc.owner}`}
      </span>
    </div>
  )
}
