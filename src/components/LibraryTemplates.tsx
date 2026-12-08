import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { FileSpreadsheet, FileText, Image, Plus, Presentation, Search, X } from 'lucide-react'
import { blankPage, blankSlides, libraryTemplates, libraryTypeLabels, type LibraryDraft, type LibraryTemplate } from '../lib/library-workspace'
import { CodexSegmented } from './CodexControls'
import { Modal } from './Modal'
import { LibraryDraftPreview } from './LibraryDocument'
import './library-templates.css'

const templateTypes = ['recommended', 'page', 'slide', 'sheet', 'image'] as const
const typeIcons = { page: FileText, slide: Presentation, sheet: FileSpreadsheet, image: Image }

export function LibraryTemplateDialog({ open, onClose, onCreate }: {
  open: boolean
  onClose: () => void
  onCreate: (title: string, draft: LibraryDraft) => void
}) {
  return (
    <Modal open={open} onClose={onClose} className="library-template-modal" labelledBy="library-template-title">
      {open && <TemplatePicker onClose={onClose} onCreate={onCreate} />}
    </Modal>
  )
}

function TemplatePicker({ onClose, onCreate }: {
  onClose: () => void
  onCreate: (title: string, draft: LibraryDraft) => void
}) {
  const [type, setType] = useState<(typeof templateTypes)[number]>('recommended')
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<LibraryTemplate | null>(null)
  const [title, setTitle] = useState('')
  const [importError, setImportError] = useState('')
  const searchRef = useRef<HTMLInputElement>(null)
  const searchTrigger = useRef<HTMLButtonElement>(null)
  const nameRef = useRef<HTMLInputElement>(null)
  const selectionTrigger = useRef<HTMLElement | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)
  const createMenu = useRef<HTMLDetailsElement>(null)
  const importRequest = useRef(0)
  const term = query.trim().toLocaleLowerCase()
  const visible = libraryTemplates.filter((item) => (type === 'recommended' || item.draft.kind === type) &&
    `${item.title} ${item.description}`.toLocaleLowerCase().includes(term))

  function choose(template: LibraryTemplate) {
    const activeElement = document.activeElement
    if (createMenu.current?.contains(activeElement)) {
      selectionTrigger.current = createMenu.current.querySelector('summary')
      createMenu.current.open = false
    } else if (activeElement instanceof HTMLElement) {
      selectionTrigger.current = activeElement
    }
    setSelected(template)
    setTitle(template.title)
    setImportError('')
    window.requestAnimationFrame(() => nameRef.current?.focus())
  }

  function updateQuery(value: string) {
    setSelected(null)
    setQuery(value)
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (selected && title.trim()) onCreate(title.trim(), selected.draft)
  }

  async function importText(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ''
    if (!file) return
    const request = ++importRequest.current
    if (!/\.(?:md|txt)$/i.test(file.name)) {
      setImportError('请选择 Markdown 或纯文本文件。')
      return
    }
    try {
      const body = await file.text()
      if (request !== importRequest.current) return
      choose({ id: 'imported', title: file.name.replace(/\.(?:md|txt)$/i, '') || '导入的页面', description: '从本地文件导入。', draft: { kind: 'page', body, preview: false } })
    } catch {
      if (request === importRequest.current) setImportError('无法读取这个文件。')
    }
  }

  return (
    <div className="library-template-picker">
      <header className="library-template-header">
        <h2 id="library-template-title">模板</h2>
        <div className="library-template-actions">
          <button type="button" ref={searchTrigger} className="entry-icon-button" aria-label="搜索模板" aria-expanded={searchOpen} aria-controls="library-template-search" onClick={() => {
            if (searchOpen) updateQuery('')
            setSearchOpen(!searchOpen)
            if (!searchOpen) window.requestAnimationFrame(() => searchRef.current?.focus())
          }}><Search size={17} aria-hidden="true" /></button>
          <details className="library-template-create" ref={createMenu} onBlur={(event) => {
            if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false
          }} onKeyDown={(event) => {
            if (event.key !== 'Escape' || !event.currentTarget.open) return
            event.preventDefault()
            event.stopPropagation()
            event.currentTarget.open = false
            event.currentTarget.querySelector('summary')?.focus()
          }}>
            <summary className="settings-secondary-button"><Plus size={15} aria-hidden="true" /> 从空白开始</summary>
            <div className="library-template-create__items">
              <button type="button" onClick={() => choose(blankPage)}>空白页面</button>
              <button type="button" onClick={() => choose(blankSlides)}>空白幻灯片</button>
              <button type="button" onClick={() => fileInput.current?.click()}>导入 Markdown 或文本</button>
            </div>
          </details>
          <input type="file" hidden ref={fileInput} accept=".md,.txt,text/markdown,text/plain" aria-label="导入页面文本" onChange={importText} />
          <button type="button" className="entry-icon-button" aria-label="关闭模板" autoFocus onClick={onClose}><X size={17} aria-hidden="true" /></button>
        </div>
      </header>
      <div className="library-template-selection">
        <CodexSegmented
          ariaLabel="模板类型"
          size="sm"
          value={type}
          onChange={(item) => {
            setType(item)
            setSelected(null)
          }}
          options={templateTypes.map((item) => ({
            value: item,
            label: item === 'recommended' ? '为你推荐' : libraryTypeLabels[item],
          }))}
        />
        <div id="library-template-search" className="library-template-search" hidden={!searchOpen}>
          <Search size={16} aria-hidden="true" />
          <input ref={searchRef} type="search" value={query} aria-label="模板名称或说明" placeholder="搜索模板" onChange={(event) => updateQuery(event.currentTarget.value)} onKeyDown={(event) => {
            if (event.key !== 'Escape' || event.nativeEvent.isComposing) return
            event.preventDefault()
            event.stopPropagation()
            updateQuery('')
            setSearchOpen(false)
            searchTrigger.current?.focus()
          }} />
          {query && <button type="button" className="entry-icon-button" aria-label="清空模板搜索" onClick={() => { updateQuery(''); searchRef.current?.focus() }}><X size={15} aria-hidden="true" /></button>}
        </div>
      </div>
      {importError && <p className="library-template-result" role="status">{importError}</p>}
      <div className="library-template-grid">
        {visible.map((item) => {
          const Icon = typeIcons[item.draft.kind]
          return (
            <button type="button" className="library-template-card" key={item.id} aria-pressed={selected?.id === item.id} onClick={() => choose(item)}>
              <span className="library-template-card__type"><Icon size={17} aria-hidden="true" /> {libraryTypeLabels[item.draft.kind]}</span>
              <strong>{item.title}</strong>
              <small>{item.description}</small>
            </button>
          )
        })}
        {!visible.length && <p className="library-template-result" role="status">未找到匹配的模板。</p>}
      </div>
      {selected && (
        <form className="library-template-preview" aria-label="使用所选模板" onSubmit={submit}>
          <h3>{selected.title}</h3>
          <LibraryDraftPreview draft={selected.draft} />
          <label>资料名称<input ref={nameRef} required value={title} onChange={(event) => setTitle(event.currentTarget.value)} /></label>
          <footer>
            <button type="button" className="settings-secondary-button" onClick={() => {
              setSelected(null)
              const target = selectionTrigger.current?.isConnected ? selectionTrigger.current : searchTrigger.current
              target?.focus({ preventScroll: true })
            }}>取消选择</button>
            <button type="submit" className="primary-button" disabled={!title.trim()}>使用模板</button>
          </footer>
        </form>
      )}
    </div>
  )
}
