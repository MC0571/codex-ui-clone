import { useState } from 'react'
import { BarChart2, ChevronDown, ChevronLeft, ChevronRight, Image as ImageIcon, Maximize2, MessageSquarePlus, Play, Plus, Type } from 'lucide-react'
import type { LibraryDraft, LibraryItem } from '../../lib/library-workspace'
import { Modal } from '../Modal'
import { LibraryDetailComposer } from './LibraryDetailComposer'
import { LibraryDetailTopbar } from './LibraryDetailTopbar'

interface LibrarySlideWorkspaceProps {
  doc: LibraryItem
  draft: Extract<LibraryDraft, { kind: 'slide' }>
  onBack: () => void
  onEdit: (title: string, draft: LibraryDraft) => void
  onRename?: () => void
  onToggleFavorite?: () => void
  onDelete?: () => void
  onContinueInChat?: (prompt: string) => void
  onAction?: (message: string) => void
}

/**
 * Native-style Slide workspace with left 182.6px thumbnail rail, 1134.6px editable 16:9 canvas, Speaker notes, and topbar tools.
 */
export function LibrarySlideWorkspace({
  doc,
  draft,
  onBack,
  onEdit,
  onRename,
  onToggleFavorite,
  onDelete,
  onContinueInChat,
  onAction,
}: LibrarySlideWorkspaceProps) {
  const [notesOpen, setNotesOpen] = useState(false)
  const [railVisible, setRailVisible] = useState(true)
  const [presenting, setPresenting] = useState(false)
  const [zoom, setZoom] = useState(100)

  const slides = draft.slides.length ? draft.slides : [{ title: '', body: '', notes: '' }]
  const activeIndex = Math.max(0, Math.min(draft.index, slides.length - 1))
  const slide = slides[activeIndex]

  function setSlideIndex(index: number) {
    onEdit(doc.title, { ...draft, index: Math.max(0, Math.min(slides.length - 1, index)) })
  }

  function updateSlide(patch: Partial<(typeof slides)[number]>) {
    const nextSlides = slides.map((s, idx) => (idx === activeIndex ? { ...s, ...patch } : s))
    onEdit(doc.title, { ...draft, slides: nextSlides })
  }

  function addSlide() {
    const nextSlides = [...slides, { title: `新幻灯片 ${slides.length + 1}`, body: '• 补充核心结论或数据指标', notes: '' }]
    onEdit(doc.title, { kind: 'slide', slides: nextSlides, index: nextSlides.length - 1 })
    onAction?.(`已添加第 ${nextSlides.length} 张幻灯片`)
  }

  const isEmpty = !slide.title.trim() && !slide.body.trim()

  return (
    <section className="lib-detail-shell" aria-label="幻灯片工作区">
      <LibraryDetailTopbar
        doc={doc}
        onBack={onBack}
        onRename={onRename}
        onToggleFavorite={onToggleFavorite}
        onDelete={onDelete}
        onAction={onAction}
        tools={
          <>
            <button type="button" className="lib-detail-tool-btn" aria-label="新增幻灯片" onClick={addSlide}>
              <Plus size={14} aria-hidden="true" />
              <span>新增</span>
            </button>
            <button
              type="button"
              className="lib-detail-tool-btn"
              onClick={() => updateSlide({ body: slide.body ? `${slide.body}\n• 新增要点说明` : '• 新增要点说明' })}
            >
              <Type size={14} aria-hidden="true" />
              <span>文本</span>
            </button>
            <button
              type="button"
              className="lib-detail-tool-btn"
              onClick={() => updateSlide({ body: slide.body ? `${slide.body}\n[示意图 · 架构概览]` : '[示意图 · 架构概览]' })}
            >
              <ImageIcon size={14} aria-hidden="true" />
              <span>图像</span>
            </button>
            <button
              type="button"
              className="lib-detail-tool-btn"
              onClick={() => updateSlide({ body: slide.body ? `${slide.body}\n指标：P95 延迟 < 24ms · 构建耗时 -38%` : '指标：P95 延迟 < 24ms · 构建耗时 -38%' })}
            >
              <BarChart2 size={14} aria-hidden="true" />
              <span>图表</span>
            </button>
            <button
              type="button"
              className="lib-detail-tool-btn"
              onClick={() => setNotesOpen(true)}
            >
              <MessageSquarePlus size={14} aria-hidden="true" />
              <span>添加备注</span>
            </button>
          </>
        }
        extraRight={
          <>
            <button
              type="button"
              className="lib-detail-tool-btn lib-detail-tool-btn--compact-label"
              aria-label={zoom === 100 ? '适应窗口' : '缩放 85%'}
              title={zoom === 100 ? '适应窗口' : '缩放 85%'}
              onClick={() => setZoom((z) => (z === 100 ? 85 : 100))}
            >
              <Maximize2 size={13} aria-hidden="true" />
              <span>{zoom === 100 ? '适应窗口' : '85%'}</span>
            </button>
            <button
              type="button"
              className="lib-detail-tool-btn is-active"
              onClick={() => setPresenting(true)}
            >
              <Play size={13} aria-hidden="true" />
              <span>演示</span>
            </button>
          </>
        }
      />

      <div className="lib-slide-stage">
        {railVisible && (
          <aside className="lib-slide-rail" aria-label="幻灯片缩略图栏">
            <div className="lib-slide-rail__head">
              <span>{slides.length} {slides.length === 1 ? 'slide' : 'slides'}</span>
              <button
                type="button"
                className="entry-icon-button"
                aria-label="收起缩略图栏"
                onClick={() => setRailVisible(false)}
              >
                <ChevronLeft size={14} aria-hidden="true" />
              </button>
            </div>

            {slides.map((item, idx) => (
              <button
                type="button"
                key={idx}
                className={`lib-slide-thumb${idx === activeIndex ? ' is-active' : ''}`}
                aria-current={idx === activeIndex ? 'true' : undefined}
                onClick={() => setSlideIndex(idx)}
              >
                <span className="lib-slide-thumb__num">{idx + 1}</span>
                <span className="lib-slide-thumb__card">
                  <strong>{item.title.trim() || '未命名幻灯片'}</strong>
                  <span>{item.body.split('\n')[0] || '空白内容'}</span>
                </span>
              </button>
            ))}

            <button
              type="button"
              className="lib-slide-rail__add"
              aria-label="新建幻灯片"
              onClick={addSlide}
            >
              <Plus size={15} aria-hidden="true" />
            </button>
          </aside>
        )}

        <div className="lib-slide-canvas-col">
          {!railVisible && (
            <button
              type="button"
              className="lib-detail-tool-btn"
              style={{ alignSelf: 'flex-start' }}
              onClick={() => setRailVisible(true)}
            >
              显示缩略图 ({slides.length})
            </button>
          )}

          <div
            className="lib-slide-canvas"
            style={{ width: `min(${Math.round((1134.6 * zoom) / 100)}px, 100%)` }}
          >
            <input
              type="text"
              className="lib-slide-canvas__title"
              value={slide.title}
              placeholder="输入幻灯片标题"
              aria-label="幻灯片标题"
              onChange={(event) => updateSlide({ title: event.currentTarget.value })}
            />
            <div className="lib-slide-canvas__accent" aria-hidden="true" />
            <textarea
              className="lib-slide-canvas__body"
              value={slide.body}
              placeholder="输入幻灯片正文或要点…"
              aria-label="幻灯片正文"
              onChange={(event) => updateSlide({ body: event.currentTarget.value })}
            />
            {isEmpty && (
              <span className="lib-slide-canvas__empty-hint">
                直接编辑幻灯片，或向 ChatGPT 寻求帮助。
              </span>
            )}
          </div>

          <div className="lib-slide-notes-bar">
            <button
              type="button"
              className="lib-slide-notes-toggle"
              aria-expanded={notesOpen}
              onClick={() => setNotesOpen((v) => !v)}
            >
              <ChevronDown
                size={13}
                style={{ transform: notesOpen ? 'rotate(180deg)' : undefined, transition: 'transform 140ms ease' }}
                aria-hidden="true"
              />
              <span>Speaker notes</span>
            </button>
            {notesOpen && (
              <textarea
                rows={3}
                className="lib-slide-notes-box"
                value={slide.notes}
                placeholder="输入演讲者备注…"
                aria-label="演讲者备注"
                onChange={(event) => updateSlide({ notes: event.currentTarget.value })}
              />
            )}
          </div>
        </div>
      </div>

      <LibraryDetailComposer
        contextTitle={doc.title.trim() || '未命名幻灯片'}
        contextKindLabel="幻灯片"
        onContinueInChat={onContinueInChat}
        onAction={onAction}
      />

      <Modal open={presenting} onClose={() => setPresenting(false)} className="slide-deck-modal">
        <div className="slide-deck-present">
          <div className="slide-deck-present__head">
            <strong>{doc.title || '演示文稿'} · 第 {activeIndex + 1} / {slides.length} 张</strong>
            <div style={{ display: 'flex', gap: 6 }}>
              <button type="button" className="workspace-artifact-button" disabled={activeIndex === 0} onClick={() => setSlideIndex(activeIndex - 1)}>
                <ChevronLeft size={14} /> 上一张
              </button>
              <button type="button" className="workspace-artifact-button" disabled={activeIndex >= slides.length - 1} onClick={() => setSlideIndex(activeIndex + 1)}>
                下一张 <ChevronRight size={14} />
              </button>
              <button type="button" className="workspace-artifact-button" onClick={() => setPresenting(false)}>退出演示</button>
            </div>
          </div>
          <div className="slide-deck-stage">
            <h2>{slide.title.trim() || '未命名幻灯片'}</h2>
            <p>{slide.body.trim() || '（此张幻灯片暂无正文）'}</p>
          </div>
          {slide.notes && <div className="slide-deck-present__notes">备注：{slide.notes}</div>}
        </div>
      </Modal>
    </section>
  )
}
