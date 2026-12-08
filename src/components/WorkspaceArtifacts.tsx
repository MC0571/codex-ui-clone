import { useId, useRef, useState, type KeyboardEvent } from 'react'
import { ChevronLeft, ChevronRight, Copy, FileText, Play, Plus } from 'lucide-react'
import { CodexSelect } from './CodexControls'
import { Modal } from './Modal'
import './workspace-artifacts.css'

export interface PageDraft {
  title: string
  body: string
  preview: boolean
}

interface SlideDraft {
  title: string
  body: string
  notes: string
}

export interface SlideDeck {
  title: string
  slides: SlideDraft[]
  index: number
}

export const newPageDraft: PageDraft = {
  title: '',
  body: '## 本次讨论\n\n记录已经达成的决定和仍需确认的问题。\n\n## 下一步\n\n- 明确负责人。\n- 约定下一次检查进度的时间。',
  preview: false,
}

export const sampleDeck: SlideDeck = {
  title: '项目交接',
  index: 0,
  slides: [
    { title: '目前进展', body: '第一版已经完成。\n文档和预览可以一起交给下一位同事。', notes: '先说明交接范围，再打开预览。' },
    { title: '还需确认', body: '核对各项工作的负责人。\n确认下次评审时间。', notes: '在结束前记录需要确认的事项。' },
    { title: '下一步', body: '整理变更和待办。\n把交接记录放在项目资料中。', notes: '请接手同事复述自己的第一步。' },
  ],
}

export function WorkspaceMarkdown({ content }: { content: string }) {
  return content.split('\n\n').map((block, index) => {
    if (block.startsWith('# ')) return <h1 key={index}>{block.slice(2)}</h1>
    if (block.startsWith('## ')) return <h2 key={index}>{block.slice(3)}</h2>
    const lines = block.split('\n')
    if (lines.every((line) => line.startsWith('- '))) {
      return <ul key={index}>{lines.map((line, lineIndex) => <li key={lineIndex}>{line.slice(2)}</li>)}</ul>
    }
    return <p key={index}>{block}</p>
  })
}

export function WorkspacePage({ draft, onChange, onCopy }: {
  draft: PageDraft
  onChange: (draft: PageDraft) => void
  onCopy: (text: string) => void
}) {
  const title = draft.title.trim() || '未命名页面'
  return (
    <section className="workspace-artifact" aria-label="页面草稿">
      <header className="workspace-artifact-header">
        <span className="workspace-artifact-kind"><FileText size={16} aria-hidden="true" /> 页面</span>
        <div className="workspace-artifact-actions" role="group" aria-label="页面视图">
          <button type="button" className="workspace-artifact-button" aria-pressed={!draft.preview} onClick={() => onChange({ ...draft, preview: false })}>编辑</button>
          <button type="button" className="workspace-artifact-button" aria-pressed={draft.preview} onClick={() => onChange({ ...draft, preview: true })}>预览</button>
          <button type="button" className="workspace-artifact-button" onClick={() => onCopy(`# ${title}\n\n${draft.body}`)}><Copy size={14} aria-hidden="true" /> 复制 Markdown</button>
        </div>
      </header>
      <div className="workspace-artifact-scroll">
        {draft.preview ? (
          <article className="workspace-page-preview" aria-label="页面预览">
            <h1>{title}</h1>
            {draft.body.trim() && <WorkspaceMarkdown content={draft.body} />}
          </article>
        ) : (
          <div className="workspace-artifact-editor">
            <label>标题<input placeholder="未命名页面" value={draft.title} onChange={(event) => onChange({ ...draft, title: event.currentTarget.value })} /></label>
            <label>正文（Markdown）<textarea rows={10} value={draft.body} onChange={(event) => onChange({ ...draft, body: event.currentTarget.value })} /></label>
          </div>
        )}
      </div>
    </section>
  )
}

export function WorkspaceSlides({ deck, onChange }: {
  deck: SlideDeck
  onChange: (deck: SlideDeck) => void
}) {
  const [presentation, setPresentation] = useState<'slides' | 'notes' | null>(null)
  const modalTitleId = useId()
  const presentMenuRef = useRef<HTMLDetailsElement>(null)
  const slideTitleRef = useRef<HTMLInputElement>(null)
  const slide = deck.slides[deck.index]
  const position = `第 ${deck.index + 1} 张，共 ${deck.slides.length} 张`
  const deckTitle = deck.title.trim() || '未命名幻灯片'

  function setSlide(index: number) {
    const clamped = Math.max(0, Math.min(deck.slides.length - 1, index))
    if (clamped !== deck.index) onChange({ ...deck, index: clamped })
  }

  function updateSlide(update: Partial<SlideDraft>) {
    const slides = deck.slides.map((item, index) => index === deck.index ? { ...item, ...update } : item)
    onChange({ ...deck, slides })
  }

  function addSlide() {
    onChange({ ...deck, index: deck.slides.length, slides: [...deck.slides, { title: '', body: '', notes: '' }] })
    slideTitleRef.current?.focus()
  }

  function startPresentation(mode: 'slides' | 'notes') {
    if (presentMenuRef.current) {
      presentMenuRef.current.open = false
      presentMenuRef.current.querySelector('summary')?.focus()
    }
    setPresentation(mode)
  }

  function onPresentationKeyDown(event: KeyboardEvent) {
    if (event.defaultPrevented || event.nativeEvent.isComposing) return
    if (event.key === 'Escape') {
      event.stopPropagation()
      return
    }
    if (event.altKey || event.ctrlKey || event.metaKey) return
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      setSlide(deck.index + (event.key === 'ArrowLeft' ? -1 : 1))
    }
  }

  function slideNavigation() {
    return (
      <div className="workspace-slide-navigation" role="group" aria-label="幻灯片导航">
        <button type="button" className="workspace-artifact-button" aria-label="上一张幻灯片" disabled={deck.index === 0} onClick={() => setSlide(deck.index - 1)}><ChevronLeft size={17} aria-hidden="true" /></button>
        <span role="status">{position}</span>
        <button type="button" className="workspace-artifact-button" aria-label="下一张幻灯片" disabled={deck.index === deck.slides.length - 1} onClick={() => setSlide(deck.index + 1)}><ChevronRight size={17} aria-hidden="true" /></button>
      </div>
    )
  }

  return (
    <section className="workspace-artifact workspace-slide-editor" aria-label="幻灯片草稿">
      <header className="workspace-artifact-header">
        <label className="workspace-deck-title">文稿标题<input value={deck.title} placeholder="未命名幻灯片" onChange={(event) => onChange({ ...deck, title: event.currentTarget.value })} /></label>
        <div className="workspace-artifact-actions">
          <button type="button" className="workspace-artifact-button" onClick={addSlide}><Plus size={15} aria-hidden="true" /> 添加幻灯片</button>
          <details className="workspace-present-menu" ref={presentMenuRef}
            onBlur={(event) => {
              if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false
            }}
            onKeyDown={(event) => {
              if (event.key !== 'Escape' || !event.currentTarget.open) return
              event.preventDefault()
              event.stopPropagation()
              event.currentTarget.open = false
              event.currentTarget.querySelector('summary')?.focus()
            }}>
            <summary className="workspace-artifact-button"><Play size={14} aria-hidden="true" /> 演示</summary>
            <div className="workspace-present-menu__actions">
              <button type="button" onClick={() => startPresentation('slides')}>开始演示</button>
              <button type="button" onClick={() => startPresentation('notes')}>使用演讲者备注演示</button>
            </div>
          </details>
        </div>
      </header>
      <div className="workspace-artifact-scroll">
        <div className="workspace-slide-tools">
          <div className="workspace-slide-jump">
            <span>跳转到幻灯片</span>
            <CodexSelect
              ariaLabel="跳转到幻灯片"
              variant="compact"
              value={String(deck.index)}
              onChange={(next) => setSlide(Number(next))}
              options={deck.slides.map((item, index) => ({
                value: String(index),
                label: `${index + 1}. ${item.title || '未命名幻灯片'}`,
              }))}
            />
          </div>
          {slideNavigation()}
        </div>
        <SlidePreview slide={slide} />
        <div className="workspace-artifact-editor workspace-slide-fields">
          <label>幻灯片标题<input ref={slideTitleRef} value={slide.title} onChange={(event) => updateSlide({ title: event.currentTarget.value })} /></label>
          <label>幻灯片正文<textarea rows={3} value={slide.body} onChange={(event) => updateSlide({ body: event.currentTarget.value })} /></label>
          <label>演讲者备注<textarea rows={2} value={slide.notes} onChange={(event) => updateSlide({ notes: event.currentTarget.value })} /></label>
        </div>
      </div>
      <Modal open={presentation !== null} onClose={() => setPresentation(null)} className="workspace-presentation-modal" labelledBy={modalTitleId}>
        {presentation && (
          <section className="workspace-presentation" onKeyDown={onPresentationKeyDown}>
            <header className="workspace-artifact-header">
              <h1 id={modalTitleId}>{deckTitle}</h1>
              <button type="button" className="workspace-artifact-button" autoFocus onClick={() => setPresentation(null)}>退出演示</button>
            </header>
            <SlidePreview slide={slide} />
            <footer className="workspace-presentation__footer">
              {slideNavigation()}
              {presentation === 'notes' && <section aria-label="演讲者备注"><h2>演讲者备注</h2><p>{slide.notes || '本张幻灯片暂无备注。'}</p></section>}
            </footer>
          </section>
        )}
      </Modal>
    </section>
  )
}

function SlidePreview({ slide }: { slide: SlideDraft }) {
  return (
    <article className="workspace-slide-preview" aria-label="幻灯片预览">
      <h2>{slide.title.trim() || '未命名幻灯片'}</h2>
      {slide.body.trim() && <p>{slide.body}</p>}
    </article>
  )
}
