import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import { Check, ChevronRight, FileText, GitPullRequest, PanelRight, Pin, Search, SlidersHorizontal, X } from 'lucide-react'
import { CodexCheckbox, CodexSelect, CodexSegmented } from './CodexControls'
import { Modal } from './Modal'
import { WorkspaceDiff } from './WorkspaceDiff'
import { pullRequests, type PullRequest, type ReviewGroup, type ReviewLayout, type ReviewWorkspace } from '../hooks/useDemoCodeReview'
import './code-review-workspace.css'

export { useDemoCodeReview, type PullRequest, type ReviewGroup, type ReviewLayout, type ReviewWorkspace } from '../hooks/useDemoCodeReview'

type ReviewTab = 'summary' | 'changes'

const groups: { id: ReviewGroup; title: string }[] = [
  { id: 'recent', title: '最近' },
  { id: 'authored', title: '我创建的' },
  { id: 'requested', title: '待我审查' },
  { id: 'team', title: '需要我的团队审查' },
  { id: 'merged', title: '最近合并' },
]

export function CodeReviewSidebar({ workspace }: { workspace: ReviewWorkspace }) {
  const [query, setQuery] = useState('')
  const [density, setDensity] = useState<'compact' | 'detailed'>('detailed')
  const [included, setIncluded] = useState<ReviewGroup[]>(groups.map((group) => group.id))
  const [expanded, setExpanded] = useState<ReviewGroup[]>(['recent', 'authored', 'team', 'merged'])
  const [showMore, setShowMore] = useState<ReviewGroup[]>([])
  const searchRef = useRef<HTMLInputElement>(null)
  const menuRef = useRef<HTMLDetailsElement>(null)
  const term = query.trim().toLocaleLowerCase()
  const matches = pullRequests.filter((item) => `#${item.number} ${item.title} ${item.repository} ${item.branch}`.toLocaleLowerCase().includes(term))

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      const menu = menuRef.current
      if (menu?.open && event.target instanceof Node && !menu.contains(event.target)) menu.open = false
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [])

  function renderRow(item: PullRequest) {
    return (
      <li key={item.number}>
        <button className="review-demo-row" type="button" aria-current={workspace.active?.number === item.number ? 'true' : undefined} onClick={() => workspace.select(item.number)}>
          <GitPullRequest size={15} aria-hidden="true" />
          <span><strong>{item.title}</strong>{density === 'detailed' && <small>{item.repository} · #{item.number}</small>}</span>
        </button>
      </li>
    )
  }

  return (
    <aside className="entry-sidebar review-demo-sidebar" aria-label="拉取请求列表">
      <header>
        <h2>代码审查</h2>
        <details className="review-demo-menu" ref={menuRef} onBlur={(event) => {
          if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false
        }} onKeyDown={(event) => {
          if (event.key !== 'Escape' || !event.currentTarget.open) return
          event.preventDefault()
          event.currentTarget.open = false
          event.currentTarget.querySelector('summary')?.focus()
        }}>
          <summary className="entry-icon-button" aria-label="侧边栏显示选项" title="侧边栏显示选项"><SlidersHorizontal size={16} aria-hidden="true" /></summary>
          <div className="review-demo-menu__content">
            <fieldset>
              <legend>列表布局</legend>
              <CodexSegmented
                ariaLabel="列表布局"
                size="sm"
                value={density}
                onChange={setDensity}
                options={[
                  { value: 'compact', label: '紧凑' },
                  { value: 'detailed', label: '详细' },
                ]}
              />
            </fieldset>
            <fieldset>
              <legend>显示分组</legend>
              {groups.map(({ id, title }) => (
                <CodexCheckbox
                  key={id}
                  checked={included.includes(id)}
                  label={title}
                  onChange={(checked) => {
                    setIncluded((current) => checked ? [...current, id] : current.filter((item) => item !== id))
                  }}
                />
              ))}
            </fieldset>
          </div>
        </details>
      </header>
      <div className="review-demo-search" role="search" aria-label="拉取请求">
        <Search size={16} aria-hidden="true" />
        <input type="search" aria-label="搜索拉取请求" placeholder="搜索拉取请求" ref={searchRef} value={query} onChange={(event) => setQuery(event.currentTarget.value)} />
        {query && <button type="button" className="entry-icon-button" aria-label="清空搜索" onClick={() => { setQuery(''); searchRef.current?.focus() }}><X size={15} aria-hidden="true" /></button>}
      </div>
      <div className="review-demo-groups">
        {term ? (
          matches.length ? <ul className="review-demo-list" aria-label="搜索结果">{matches.map(renderRow)}</ul>
            : <p className="review-demo-muted" role="status">未找到 Pull Request</p>
        ) : (
          <>
            {workspace.pinned.length > 0 && <section className="review-demo-group"><h3>已置顶</h3><ul className="review-demo-list">{pullRequests.filter((item) => workspace.pinned.includes(item.number)).map(renderRow)}</ul></section>}
            {groups.filter((group) => included.includes(group.id)).map(({ id, title }) => {
              const items = id === 'recent' ? workspace.recent.flatMap((number) => pullRequests.filter((item) => item.number === number))
                : pullRequests.filter((item) => item.group === id)
              const open = expanded.includes(id)
              const all = showMore.includes(id)
              const groupId = `review-demo-group-${id}`
              return (
                <section className="review-demo-group" key={id}>
                  <h3><button type="button" aria-controls={groupId} aria-expanded={open} onClick={() => setExpanded((current) => open ? current.filter((item) => item !== id) : [...current, id])}><ChevronRight size={15} aria-hidden="true" />{title}<small>{items.length}</small></button></h3>
                  <div id={groupId} hidden={!open}>
                    {items.length > 0 ? <ul className="review-demo-list">{(all ? items : items.slice(0, 2)).map(renderRow)}</ul> : <p className="review-demo-muted">此分组暂无拉取请求。</p>}
                    {items.length > 2 && <button type="button" className="review-demo-more" onClick={() => setShowMore((current) => all ? current.filter((item) => item !== id) : [...current, id])}>{all ? '收起显示' : '展开显示'}</button>}
                  </div>
                </section>
              )
            })}
            {!included.length && !workspace.pinned.length && <p className="review-demo-muted">已隐藏所有分组。</p>}
          </>
        )}
      </div>
    </aside>
  )
}

export function CodeReviewPage({ workspace, sidebarOpen }: { workspace: ReviewWorkspace; sidebarOpen: boolean }) {
  return (
    <main className="main-panel review-demo-page" data-sidebar-visible={sidebarOpen}>
      {!sidebarOpen && (
        <header className="review-demo-history">
          <div className="review-demo-picker">
            <span>拉取请求</span>
            <CodexSelect
              ariaLabel="选择演示拉取请求"
              variant="compact"
              value={String(workspace.active?.number ?? pullRequests[0].number)}
              onChange={(next) => workspace.select(Number(next))}
              options={pullRequests.map((item) => ({ value: String(item.number), label: `#${item.number} ${item.title}` }))}
            />
          </div>
          <span>演示拉取请求</span>
        </header>
      )}
      {workspace.active ? <ReviewDetail key={workspace.active.number} review={workspace.active} workspace={workspace} /> : (
        <section className="review-demo-empty">
          <svg width="25" height="26" viewBox="0 0 25 26" fill="none" aria-hidden="true">
            <circle cx="12.5" cy="21" r="2.2" stroke="currentColor" strokeWidth="1.7" />
            <circle cx="5.5" cy="5.5" r="2.2" stroke="currentColor" strokeWidth="1.7" />
            <circle cx="12.5" cy="5.5" r="2.2" stroke="currentColor" strokeWidth="1.7" />
            <circle cx="19.5" cy="5.5" r="2.2" stroke="currentColor" strokeWidth="1.7" />
            <path d="M12.5 7.7V18.8M5.5 7.7C5.5 13 12.5 12 12.5 16.5M19.5 7.7C19.5 13 12.5 12 12.5 16.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
          <h1>选择一个拉取请求</h1>
          <p>打开一条示例记录，查看摘要、文件差异并填写审查草稿。</p>
        </section>
      )}
    </main>
  )
}

const detailTabs = [{ id: 'summary', label: '摘要' }, { id: 'changes', label: '更改' }] as const

function ReviewDetail({ review, workspace }: { review: PullRequest; workspace: ReviewWorkspace }) {
  const [tab, setTab] = useState<ReviewTab>('summary')
  const [draftOpen, setDraftOpen] = useState(false)
  const [draft, setDraft] = useState('')
  const [checksOpen, setChecksOpen] = useState(true)
  const draftRef = useRef<HTMLTextAreaElement>(null)
  const isPinned = workspace.pinned.includes(review.number)

  useEffect(() => {
    if (draftOpen) draftRef.current?.focus()
  }, [draftOpen])

  function submitDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!draft.trim()) return
    workspace.saveDraft(review.number, draft.trim())
    setDraftOpen(false)
  }

  return (
    <>
      <header className="review-demo-title">
        <p>{review.repository} · #{review.number}</p>
        <h1>{review.title}</h1>
        <div className="review-demo-title__meta">
          <span className="review-demo-badge">{review.group === 'merged' ? '已合并' : '开放'}</span>
          <code>{review.branch} → main</code>
        </div>
      </header>
      <div className="review-demo-detail-toolbar">
        <div className="review-demo-tabs" role="tablist" aria-label="拉取请求详情">
          {detailTabs.map((item, index) => <button type="button" key={item.id} id={`review-demo-tab-${item.id}`} role="tab" tabIndex={tab === item.id ? 0 : -1} aria-selected={tab === item.id} aria-controls={`review-demo-panel-${item.id}`} onClick={() => setTab(item.id)} onKeyDown={(event) => {
            if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
            event.preventDefault()
            const next = detailTabs[event.key === 'Home' ? 0 : event.key === 'End' ? 1 : 1 - index].id
            setTab(next)
            document.getElementById(`review-demo-tab-${next}`)?.focus()
          }}>{item.label}{item.id === 'changes' && <small>{review.files.length} 个文件</small>}</button>)}
        </div>
        <div className="review-demo-detail-actions">
          <button type="button" className="review-demo-button" aria-pressed={isPinned} onClick={() => workspace.togglePin(review.number)}><Pin size={15} aria-hidden="true" />{isPinned ? '已置顶' : '置顶'}</button>
          <button type="button" className="review-demo-button review-demo-button--primary" aria-haspopup="dialog" onClick={() => { setDraft(workspace.drafts[review.number] ?? ''); setDraftOpen(true) }}>审查</button>
        </div>
      </div>
      <div className="review-demo-summary" hidden={tab !== 'summary'} id="review-demo-panel-summary" role="tabpanel" aria-labelledby="review-demo-tab-summary" tabIndex={0}>
        <section><h2>说明</h2><p>{review.summary}</p></section>
        <section>
          <h2><button type="button" className="review-demo-checks" aria-expanded={checksOpen} aria-controls="review-demo-check-items" onClick={() => setChecksOpen((value) => !value)}><ChevronRight size={15} aria-hidden="true" />检查</button></h2>
          <ul id="review-demo-check-items" hidden={!checksOpen}><li><Check size={15} aria-hidden="true" /> 演示文档检查通过</li><li><Check size={15} aria-hidden="true" /> 演示预览检查通过</li></ul>
        </section>
        {workspace.drafts[review.number] && <section><h2>本地审查草稿</h2><p className="review-demo-draft">{workspace.drafts[review.number]}</p></section>}
      </div>
      <ReviewChanges review={review} workspace={workspace} hidden={tab !== 'changes'} />
      <Modal open={draftOpen} onClose={() => setDraftOpen(false)} className="review-demo-modal" labelledBy="review-demo-draft-title">
        {draftOpen && <form onSubmit={submitDraft} className="review-demo-editor" aria-labelledby="review-demo-draft-title">
          <header><h1 id="review-demo-draft-title">审查草稿</h1><button type="button" className="entry-icon-button" aria-label="关闭审查草稿" onClick={() => setDraftOpen(false)}><X size={17} aria-hidden="true" /></button></header>
          <label htmlFor="review-demo-draft">审查说明</label>
          <textarea id="review-demo-draft" ref={draftRef} required rows={5} value={draft} onChange={(event) => setDraft(event.currentTarget.value)} />
          <footer><button type="button" className="review-demo-button" onClick={() => setDraftOpen(false)}>取消</button><button type="submit" className="review-demo-button review-demo-button--primary" disabled={!draft.trim()}>保存本地草稿</button></footer>
        </form>}
      </Modal>
    </>
  )
}

function ReviewChanges({ review, workspace, hidden }: { review: PullRequest; workspace: ReviewWorkspace; hidden: boolean }) {
  const [path, setPath] = useState(review.files[0])
  const [query, setQuery] = useState('')
  const [showTree, setShowTree] = useState(true)
  const [wordWrap, setWordWrap] = useState(false)
  const [wordDiff, setWordDiff] = useState(true)
  const [hideImports, setHideImports] = useState(false)
  const [inlineComments, setInlineComments] = useState<Record<string, string[]>>({})
  const [commentInput, setCommentInput] = useState('')
  const [verdict, setVerdict] = useState<'pending' | 'approved' | 'changes'>('pending')
  const [diffWidth, setDiffWidth] = useState(0)
  const diffRef = useRef<HTMLDivElement>(null)
  const viewed = workspace.viewed[review.number] ?? []
  const visibleFiles = review.files.filter((file) => file.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()))
  const resolvedLayout = workspace.layout === 'auto' ? (diffWidth >= 680 ? 'split' : 'unified') : workspace.layout

  useLayoutEffect(() => {
    const node = diffRef.current
    if (!node || hidden) return
    const measure = () => setDiffWidth(node.clientWidth)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    return () => observer.disconnect()
  }, [hidden])

  const fileComments = inlineComments[path] ?? []

  return (
    <div className="review-demo-changes" id="review-demo-panel-changes" role="tabpanel" aria-labelledby="review-demo-tab-changes" hidden={hidden}>
      <div className="review-demo-changes__toolbar">
        <div className="review-demo-toolbar-field">
          <span>差异布局</span>
          <CodexSelect
            ariaLabel="差异布局"
            variant="compact"
            value={workspace.layout}
            onChange={(next) => workspace.setLayout(next as ReviewLayout)}
            options={[
              { value: 'auto', label: '自动' },
              { value: 'unified', label: '统一显示' },
              { value: 'split', label: '并排比较' },
            ]}
          />
        </div>
        <div className="review-demo-toolbar-field">
          <span>跳转到文件</span>
          <CodexSelect
            ariaLabel="跳转到文件"
            variant="compact"
            value={path}
            onChange={setPath}
            options={review.files.map((file) => ({ value: file, label: file }))}
          />
        </div>
        <CodexCheckbox
          checked={viewed.includes(path)}
          label="已查看"
          onChange={(checked) => workspace.setViewedFile(review.number, path, checked)}
        />
        <CodexCheckbox checked={wordWrap} label="自动换行" onChange={setWordWrap} />
        <CodexCheckbox checked={wordDiff} label="词级对比" onChange={setWordDiff} />
        <CodexCheckbox checked={hideImports} label="隐藏导入" onChange={setHideImports} />
        <button type="button" className="review-demo-button" aria-expanded={showTree} aria-controls="review-demo-files" onClick={() => setShowTree((value) => !value)}><PanelRight size={15} aria-hidden="true" />{showTree ? '隐藏文件树' : '显示文件树'}</button>
      </div>
      <div className="review-demo-changes__body">
        <div className={`review-demo-diff${wordWrap ? ' is-wrap' : ''}${wordDiff ? ' is-word-diff' : ''}${hideImports ? ' is-hide-imports' : ''}`} ref={diffRef}>
          <WorkspaceDiff key={path} path={path} layout={resolvedLayout} />
          <div className="review-inline-comments">
            <div className="review-inline-comments__head">
              <strong>文件批注与审核结论（{path}）</strong>
              <div className="review-inline-comments__verdicts">
                <button
                  type="button"
                  className={`review-demo-button${verdict === 'approved' ? ' review-demo-button--primary' : ''}`}
                  onClick={() => setVerdict(verdict === 'approved' ? 'pending' : 'approved')}
                >
                  {verdict === 'approved' ? '✓ 已批准 LGTM' : '批准 LGTM'}
                </button>
                <button
                  type="button"
                  className={`review-demo-button${verdict === 'changes' ? ' is-danger' : ''}`}
                  onClick={() => setVerdict(verdict === 'changes' ? 'pending' : 'changes')}
                >
                  {verdict === 'changes' ? '已请求修改' : '请求修改'}
                </button>
              </div>
            </div>
            {fileComments.map((text, idx) => (
              <div key={idx} className="review-inline-comment-card">
                <span>批注 #{idx + 1}</span>
                <p>{text}</p>
              </div>
            ))}
            <form
              className="review-inline-comment-form"
              onSubmit={(event) => {
                event.preventDefault()
                const clean = commentInput.trim()
                if (!clean) return
                setInlineComments((prev) => ({ ...prev, [path]: [...(prev[path] ?? []), clean] }))
                setCommentInput('')
              }}
            >
              <input
                value={commentInput}
                onChange={(event) => setCommentInput(event.currentTarget.value)}
                placeholder={`针对 ${path} 添加审查意见…`}
                aria-label="添加行内审查批注"
              />
              <button type="submit" className="review-demo-button review-demo-button--primary" disabled={!commentInput.trim()}>
                添加批注
              </button>
            </form>
          </div>
        </div>
        <aside id="review-demo-files" className="review-demo-files" aria-label="变更文件" hidden={!showTree}>
          <div className="review-demo-search"><Search size={15} aria-hidden="true" /><input type="search" aria-label="筛选文件" placeholder="筛选文件" value={query} onChange={(event) => setQuery(event.currentTarget.value)} /></div>
          <ul className="review-demo-list">
            {visibleFiles.map((file) => <li key={file}>
              <button type="button" className="review-demo-row" aria-current={file === path ? 'true' : undefined} onClick={() => setPath(file)}><FileText size={15} aria-hidden="true" /><span>{file}</span>{viewed.includes(file) && <Check size={15} aria-label="已查看" />}</button>
            </li>)}
          </ul>
          {!visibleFiles.length && <p className="review-demo-muted" role="status">没有匹配的文件。</p>}
        </aside>
      </div>
    </div>
  )
}
