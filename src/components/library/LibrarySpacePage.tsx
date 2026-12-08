import { useState } from 'react'
import { ArrowLeft, ChevronDown, Folder, MoreHorizontal, Plus, Search, Share2 } from 'lucide-react'
import type { LibrarySpace } from '../../lib/entries'
import type { LibraryItem } from '../../lib/library-workspace'
import { LibraryDetailComposer } from './LibraryDetailComposer'

interface LibrarySpacePageProps {
  space: LibrarySpace
  linkedDocs: LibraryItem[]
  onBack: () => void
  onRenameSpace: (title: string) => void
  onCreatePageInSpace: (title: string) => void
  onOpenDoc: (docId: string) => void
  onContinueInChat?: (prompt: string) => void
  onAction?: (message: string) => void
}

/**
 * Dedicated native-style Space detail page with 30px editable title, search/create bar, "概览 / 内容" tabs, and Kanban board.
 */
export function LibrarySpacePage({
  space,
  linkedDocs,
  onBack,
  onRenameSpace,
  onCreatePageInSpace,
  onOpenDoc,
  onContinueInChat,
  onAction,
}: LibrarySpacePageProps) {
  const [tab, setTab] = useState<'overview' | 'content'>('overview')
  const [query, setQuery] = useState('')
  const [cardQuery, setCardQuery] = useState('')
  const [expandedCardId, setExpandedCardId] = useState<string | null>(null)

  const filteredTerm = (cardQuery || query).trim().toLocaleLowerCase()
  const filteredDocs = linkedDocs.filter((doc) =>
    `${doc.title} ${doc.meta}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()),
  )

  return (
    <section className="lib-space-page" aria-label={`资料空间：${space.title}`}>
      <div className="lib-space-scroll">
        <div className="lib-space-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1, minWidth: 0 }}>
            <button type="button" className="entry-icon-button" aria-label="返回资料空间列表" onClick={onBack}>
              <ArrowLeft size={17} aria-hidden="true" />
            </button>
            <input
              type="text"
              className="lib-space-title-input"
              value={space.title}
              aria-label="资料空间名称"
              onChange={(event) => onRenameSpace(event.currentTarget.value)}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <label className="library-search" style={{ width: 209 }}>
              <Search size={15} strokeWidth={1.7} aria-hidden="true" />
              <input
                value={query}
                onChange={(event) => setQuery(event.currentTarget.value)}
                placeholder="搜索"
                aria-label="搜索空间内资料"
              />
            </label>
            <button
              type="button"
              className="create-button"
              style={{ minWidth: 88 }}
              onClick={() => onCreatePageInSpace(`${space.title} · 新建记录`)}
            >
              <Plus size={14} aria-hidden="true" />
              <span>新建</span>
              <ChevronDown size={13} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="lib-space-tabs-row">
          <div className="lib-space-tabs" role="tablist" aria-label="空间视图切换">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'overview'}
              className={`library-tab${tab === 'overview' ? ' is-active' : ''}`}
              onClick={() => setTab('overview')}
            >
              概览
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'content'}
              className={`library-tab${tab === 'content' ? ' is-active' : ''}`}
              onClick={() => setTab('content')}
            >
              内容（{linkedDocs.length}）
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <button
              type="button"
              className="entry-icon-button"
              aria-label="分享空间"
              onClick={() => {
                navigator.clipboard?.writeText(`${window.location.origin}/#space=${space.id}`).catch(() => {})
                onAction?.(`已复制资料空间「${space.title}」链接`)
              }}
            >
              <Share2 size={15} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="entry-icon-button"
              aria-label="空间选项"
              onClick={() => onAction?.(`当前空间「${space.title}」共关联 ${linkedDocs.length} 份资料`)}
            >
              <MoreHorizontal size={16} aria-hidden="true" />
            </button>
          </div>
        </div>

        {tab === 'overview' ? (
          <>
            <p className="lib-space-desc">{space.description}</p>
            <h2 className="lib-space-board-title">{space.boardTitle}</h2>
            <p className="lib-space-board-note">{space.boardNote}</p>

            <div className="lib-space-filter-bar">
              <label className="library-search" style={{ width: 280 }}>
                <Search size={14} strokeWidth={1.7} aria-hidden="true" />
                <input
                  value={cardQuery}
                  onChange={(event) => setCardQuery(event.currentTarget.value)}
                  placeholder="搜索任务、模块或标签"
                  aria-label="搜索看板任务"
                />
              </label>
            </div>

            <div className="lib-space-kanban">
              {space.columns.map((column) => {
                const cards = column.cards.filter((card) =>
                  `${card.title} ${card.tag} ${card.subtitle} ${card.detail}`
                    .toLocaleLowerCase()
                    .includes(filteredTerm),
                )
                return (
                  <div className="lib-space-col" key={column.id}>
                    <div className="lib-space-col__head">
                      <span>{column.title}</span>
                      <small>{cards.length}</small>
                    </div>
                    {cards.map((card) => {
                      const expanded = expandedCardId === card.id
                      return (
                        <button
                          type="button"
                          key={card.id}
                          className="lib-space-card"
                          aria-expanded={expanded}
                          onClick={() => setExpandedCardId(expanded ? null : card.id)}
                        >
                          <div className="lib-space-card__top">
                            <strong>{card.title}</strong>
                            <span className="lib-space-card__tag">{card.tag}</span>
                          </div>
                          <span className="lib-space-card__sub">{card.subtitle}</span>
                          {expanded && <p className="lib-space-card__detail">{card.detail}</p>}
                        </button>
                      )
                    })}
                  </div>
                )
              })}
            </div>
          </>
        ) : (
          <div className="library-list">
            {filteredDocs.length === 0 ? (
              <div className="library-empty">当前空间下暂无匹配的资料条目。</div>
            ) : (
              filteredDocs.map((doc) => (
                <button
                  type="button"
                  key={doc.id}
                  className="library-row"
                  style={{ width: '100%', textAlign: 'left' }}
                  onClick={() => onOpenDoc(doc.id)}
                >
                  <span className="library-row__icon">
                    <Folder size={18} strokeWidth={1.6} color="#5b5bd6" />
                  </span>
                  <span className="library-row__content">
                    <span className="library-row__title">{doc.title}</span>
                    <span className="library-row__meta">{doc.meta}</span>
                  </span>
                  <span className="library-row__owner">
                    <span className="library-avatar">M</span>
                    <span>{doc.owner}</span>
                  </span>
                </button>
              ))
            )}
          </div>
        )}
      </div>

      <LibraryDetailComposer
        contextTitle={space.title}
        contextKindLabel="资料空间"
        onContinueInChat={onContinueInChat}
        onAction={onAction}
      />
    </section>
  )
}
