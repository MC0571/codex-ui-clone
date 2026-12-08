import type { LibraryDraft, LibraryItem } from '../lib/library-workspace'
import { WorkspaceMarkdown } from './WorkspaceArtifacts'
import { LibraryDocViewer } from './library/LibraryDocViewer'
import { LibraryImageViewer } from './library/LibraryImageViewer'
import { LibraryPageEditor } from './library/LibraryPageEditor'
import { LibrarySheetWorkspace } from './library/LibrarySheetWorkspace'
import { LibrarySiteBrowser } from './library/LibrarySiteBrowser'
import { LibrarySlideWorkspace } from './library/LibrarySlideWorkspace'
import './library/library-workspaces.css'

export function LibraryDraftPreview({ draft }: { draft: LibraryDraft }) {
  switch (draft.kind) {
    case 'page':
      return draft.body.trim() ? <WorkspaceMarkdown content={draft.body} /> : <p>空白页面</p>
    case 'slide':
      return (
        <div>
          <strong>{draft.slides[0]?.title || '未命名幻灯片'}</strong>
          {draft.slides[0]?.body && <p>{draft.slides[0].body}</p>}
          <small>{draft.slides.length} 张幻灯片</small>
        </div>
      )
    case 'sheet':
      return (
        <div className="library-template-table">
          <table>
            <thead>
              <tr>
                {draft.columns.map((column) => (
                  <th key={column} scope="col">{column}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {draft.rows.slice(0, 3).map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {draft.columns.map((column, colIndex) => (
                    <td key={column}>{row[colIndex] ?? ''}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    case 'image':
      return <p className="library-document-brief">{draft.brief}</p>
    case 'doc':
      return <p className="library-document-brief">{draft.summary}</p>
    case 'site':
      return <p className="library-document-brief">{draft.description}</p>
  }
}

export function LibraryDocument({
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
}: {
  doc: LibraryItem
  draft: LibraryDraft | undefined
  onBack: () => void
  onEdit: (title: string, draft: LibraryDraft) => void
  onRename?: () => void
  onToggleFavorite?: () => void
  onDelete?: () => void
  onOpenSpace?: (spaceId: string) => void
  onContinueInChat?: (prompt: string) => void
  onAction?: (message: string) => void
}) {
  if (!draft || draft.kind === 'site') {
    const resolvedSite: Extract<LibraryDraft, { kind: 'site' }> = draft ?? {
      kind: 'site',
      url: doc.url ?? `https://${doc.id}.northstar.example/`,
      appKind: 'custom',
      description: doc.excerpt ?? doc.meta,
    }
    return (
      <LibrarySiteBrowser
        doc={doc}
        draft={resolvedSite}
        onBack={onBack}
        onEdit={onEdit}
        onContinueInChat={onContinueInChat}
        onAction={onAction}
      />
    )
  }

  if (draft.kind === 'doc') {
    return (
      <LibraryDocViewer
        doc={doc}
        draft={draft}
        onBack={onBack}
        onRename={onRename}
        onToggleFavorite={onToggleFavorite}
        onDelete={onDelete}
        onContinueInChat={onContinueInChat}
        onAction={onAction}
      />
    )
  }

  if (draft.kind === 'slide') {
    return (
      <LibrarySlideWorkspace
        key={doc.id}
        doc={doc}
        draft={draft}
        onBack={onBack}
        onEdit={onEdit}
        onRename={onRename}
        onToggleFavorite={onToggleFavorite}
        onDelete={onDelete}
        onContinueInChat={onContinueInChat}
        onAction={onAction}
      />
    )
  }

  if (draft.kind === 'sheet') {
    return (
      <LibrarySheetWorkspace
        key={doc.id}
        doc={doc}
        draft={draft}
        onBack={onBack}
        onEdit={onEdit}
        onRename={onRename}
        onToggleFavorite={onToggleFavorite}
        onDelete={onDelete}
        onContinueInChat={onContinueInChat}
        onAction={onAction}
      />
    )
  }

  if (draft.kind === 'image') {
    return (
      <LibraryImageViewer
        doc={doc}
        draft={draft}
        onBack={onBack}
        onEdit={onEdit}
        onRename={onRename}
        onToggleFavorite={onToggleFavorite}
        onDelete={onDelete}
        onContinueInChat={onContinueInChat}
        onAction={onAction}
      />
    )
  }

  return (
    <LibraryPageEditor
      doc={doc}
      draft={draft}
      onBack={onBack}
      onEdit={onEdit}
      onRename={onRename}
      onToggleFavorite={onToggleFavorite}
      onDelete={onDelete}
      onOpenSpace={onOpenSpace}
      onContinueInChat={onContinueInChat}
      onAction={onAction}
    />
  )
}
