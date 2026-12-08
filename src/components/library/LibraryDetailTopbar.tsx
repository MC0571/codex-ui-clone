import { useRef, useState, type ReactNode } from 'react'
import {
  ArrowLeft,
  ChevronDown,
  Download,
  FileSpreadsheet,
  FileText,
  Globe2,
  Image as ImageIcon,
  MessageSquare,
  MoreHorizontal,
  PanelRight,
  Pencil,
  Presentation,
  Share2,
  Star,
  Trash2,
} from 'lucide-react'
import { useDismissible } from '../../hooks/useDismissible'
import type { LibraryItem } from '../../lib/library-workspace'

interface LibraryDetailTopbarProps {
  doc: LibraryItem
  onBack: () => void
  tools?: ReactNode
  zoom?: number
  onZoomChange?: (zoom: number) => void
  onDownload?: () => void
  onRename?: () => void
  onToggleFavorite?: () => void
  onDelete?: () => void
  extraRight?: ReactNode
  onAction?: (message: string) => void
}

function KindIcon({ doc }: { doc: LibraryItem }) {
  if (doc.kind === 'sheet') return <FileSpreadsheet size={14} strokeWidth={1.75} color="#17804a" aria-hidden="true" />
  if (doc.kind === 'slide') return <Presentation size={14} strokeWidth={1.75} color="#e25b3d" aria-hidden="true" />
  if (doc.kind === 'image') return <ImageIcon size={14} strokeWidth={1.75} color="#7a4bd6" aria-hidden="true" />
  if (doc.kind === 'site') return <Globe2 size={14} strokeWidth={1.75} color="#1b8ddb" aria-hidden="true" />
  if (doc.kind === 'doc') return <FileText size={14} strokeWidth={1.75} color="#3569d4" aria-hidden="true" />
  return <FileText size={14} strokeWidth={1.75} color="#5b5bd6" aria-hidden="true" />
}

const ZOOM_STEPS = [75, 100, 125, 150] as const

/**
 * Unified 50.6px top file toolbar matching native Codex detail workspaces.
 */
export function LibraryDetailTopbar({
  doc,
  onBack,
  tools,
  zoom,
  onZoomChange,
  onDownload,
  onRename,
  onToggleFavorite,
  onDelete,
  extraRight,
  onAction,
}: LibraryDetailTopbarProps) {
  const [fileMenuOpen, setFileMenuOpen] = useState(false)
  const [zoomMenuOpen, setZoomMenuOpen] = useState(false)
  const [moreMenuOpen, setMoreMenuOpen] = useState(false)
  const [commentsOpen, setCommentsOpen] = useState(false)
  const [commentInput, setCommentInput] = useState('')
  const [comments, setComments] = useState<{ id: string; author: string; text: string; time: string }[]>([
    { id: 'c1', author: 'Marchen', text: '结构与示例数据已核对，可直接用于后续演示。', time: '10 分钟前' },
  ])

  const fileWrapRef = useRef<HTMLDivElement>(null)
  const zoomWrapRef = useRef<HTMLDivElement>(null)
  const moreWrapRef = useRef<HTMLDivElement>(null)
  const commentsWrapRef = useRef<HTMLDivElement>(null)

  useDismissible(fileMenuOpen, [fileWrapRef], () => setFileMenuOpen(false))
  useDismissible(zoomMenuOpen, [zoomWrapRef], () => setZoomMenuOpen(false))
  useDismissible(moreMenuOpen, [moreWrapRef], () => setMoreMenuOpen(false))
  useDismissible(commentsOpen, [commentsWrapRef], () => setCommentsOpen(false))

  function handleShare() {
    navigator.clipboard?.writeText(`${window.location.origin}/#doc=${doc.id}`).catch(() => {})
    onAction?.(`已复制「${doc.title}」的共享链接`)
  }

  function addComment() {
    const text = commentInput.trim()
    if (!text) return
    setComments((current) => [
      { id: `c-${Date.now()}`, author: 'Marchen', text, time: '刚刚' },
      ...current,
    ])
    setCommentInput('')
    onAction?.('已添加批注')
  }

  return (
    <header className="lib-detail-topbar" aria-label="文档工具栏">
      <div className="lib-detail-topbar__left">
        <button
          type="button"
          className="entry-icon-button lib-detail-topbar__back"
          aria-label="返回资料列表"
          onClick={onBack}
        >
          <ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" />
        </button>

        <div className="lib-detail-topbar__menu-wrap lib-detail-topbar__menu-wrap--file" ref={fileWrapRef}>
          <button
            type="button"
            className="lib-detail-file-btn"
            aria-haspopup="menu"
            aria-expanded={fileMenuOpen}
            onClick={() => setFileMenuOpen((v) => !v)}
          >
            <KindIcon doc={doc} />
            <span className="lib-detail-file-btn__title">{doc.title.trim() || '未命名资料'}</span>
            <ChevronDown size={13} strokeWidth={1.75} aria-hidden="true" />
          </button>

          {fileMenuOpen && (
            <div className="lib-detail-popover popover-card" role="menu" aria-label="文件菜单">
              {onRename && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setFileMenuOpen(false)
                    onRename()
                  }}
                >
                  <Pencil size={14} aria-hidden="true" />
                  <span>重命名</span>
                </button>
              )}
              {onDownload && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setFileMenuOpen(false)
                    onDownload()
                  }}
                >
                  <Download size={14} aria-hidden="true" />
                  <span>下载</span>
                </button>
              )}
              {onToggleFavorite && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setFileMenuOpen(false)
                    onToggleFavorite()
                  }}
                >
                  <Star size={14} aria-hidden="true" />
                  <span>{doc.favorite ? '移出收藏夹' : '添加到收藏夹'}</span>
                </button>
              )}
              <div className="lib-detail-popover__divider" role="separator" />
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setFileMenuOpen(false)
                  onBack()
                }}
              >
                <ArrowLeft size={14} aria-hidden="true" />
                <span>返回资料列表</span>
              </button>
              {onDelete && (
                <button
                  type="button"
                  role="menuitem"
                  className="is-danger"
                  onClick={() => {
                    setFileMenuOpen(false)
                    onDelete()
                  }}
                >
                  <Trash2 size={14} aria-hidden="true" />
                  <span>移至回收站</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {tools && <div className="lib-detail-topbar__tools">{tools}</div>}

      <div className="lib-detail-topbar__right">
        {zoom !== undefined && onZoomChange && (
          <div className="lib-detail-topbar__menu-wrap" ref={zoomWrapRef}>
            <button
              type="button"
              className="lib-detail-zoom-btn"
              aria-haspopup="menu"
              aria-expanded={zoomMenuOpen}
              onClick={() => setZoomMenuOpen((v) => !v)}
            >
              <span>{zoom}%</span>
              <ChevronDown size={13} strokeWidth={1.75} aria-hidden="true" />
            </button>
            {zoomMenuOpen && (
              <div className="lib-detail-popover lib-detail-popover--zoom popover-card" role="menu" aria-label="缩放比例">
                {ZOOM_STEPS.map((pct) => (
                  <button
                    type="button"
                    role="menuitem"
                    key={pct}
                    className={zoom === pct ? 'is-selected' : undefined}
                    onClick={() => {
                      onZoomChange(pct)
                      setZoomMenuOpen(false)
                    }}
                  >
                    <span>{pct}%</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {extraRight}

        {onDownload && (
          <button
            type="button"
            className="entry-icon-button"
            aria-label="下载文件"
            title="下载"
            onClick={onDownload}
          >
            <Download size={16} strokeWidth={1.7} aria-hidden="true" />
          </button>
        )}

        <div className="lib-detail-topbar__menu-wrap" ref={commentsWrapRef}>
          <button
            type="button"
            className={`entry-icon-button${commentsOpen ? ' is-active' : ''}`}
            aria-label="显示全部评论"
            aria-expanded={commentsOpen}
            title="评论"
            onClick={() => setCommentsOpen((v) => !v)}
          >
            <MessageSquare size={16} strokeWidth={1.7} aria-hidden="true" />
          </button>
          {commentsOpen && (
            <div className="lib-detail-comments popover-card" role="dialog" aria-label="评论列表">
              <div className="lib-detail-comments__head">
                <strong>评论（{comments.length}）</strong>
              </div>
              <div className="lib-detail-comments__list">
                {comments.map((c) => (
                  <div className="lib-detail-comment" key={c.id}>
                    <div className="lib-detail-comment__meta">
                      <strong>{c.author}</strong>
                      <span>{c.time}</span>
                    </div>
                    <p>{c.text}</p>
                  </div>
                ))}
              </div>
              <form
                className="lib-detail-comments__form"
                onSubmit={(event) => {
                  event.preventDefault()
                  addComment()
                }}
              >
                <input
                  type="text"
                  value={commentInput}
                  placeholder="添加评论…"
                  aria-label="添加评论"
                  onChange={(event) => setCommentInput(event.currentTarget.value)}
                />
                <button type="submit" disabled={!commentInput.trim()}>
                  发送
                </button>
              </form>
            </div>
          )}
        </div>

        <button
          type="button"
          className="lib-detail-share-btn"
          aria-label="分享"
          onClick={handleShare}
        >
          <span className="lib-detail-share-btn__avatar" aria-hidden="true">M</span>
          <Share2 size={13} strokeWidth={1.75} aria-hidden="true" />
          <span>分享</span>
        </button>

        <div className="lib-detail-topbar__menu-wrap" ref={moreWrapRef}>
          <button
            type="button"
            className="entry-icon-button"
            aria-label="更多操作"
            aria-expanded={moreMenuOpen}
            onClick={() => setMoreMenuOpen((v) => !v)}
          >
            <MoreHorizontal size={16} strokeWidth={1.7} aria-hidden="true" />
          </button>
          {moreMenuOpen && (
            <div className="lib-detail-popover popover-card" role="menu" aria-label="文件操作">
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMoreMenuOpen(false)
                  handleShare()
                }}
              >
                <Share2 size={14} aria-hidden="true" />
                <span>复制链接</span>
              </button>
              {onToggleFavorite && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMoreMenuOpen(false)
                    onToggleFavorite()
                  }}
                >
                  <Star size={14} aria-hidden="true" />
                  <span>{doc.favorite ? '移出收藏夹' : '添加到收藏夹'}</span>
                </button>
              )}
              {onDelete && (
                <>
                  <div className="lib-detail-popover__divider" role="separator" />
                  <button
                    type="button"
                    role="menuitem"
                    className="is-danger"
                    onClick={() => {
                      setMoreMenuOpen(false)
                      onDelete()
                    }}
                  >
                    <Trash2 size={14} aria-hidden="true" />
                    <span>删除</span>
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        <button
          type="button"
          className="entry-icon-button"
          aria-label="切换右侧标签页"
          title="显示标签页"
          onClick={() => onAction?.(`已在资料工作区聚焦「${doc.title}」`)}
        >
          <PanelRight size={16} strokeWidth={1.7} aria-hidden="true" />
        </button>
      </div>
    </header>
  )
}
