import { useEffect, useRef, useState, type Ref } from 'react'
import { Search, X } from 'lucide-react'
import { findWorkspaceMatches, type WorkspaceMatch } from '../lib/workspace-search'
import { CodexSelect } from './CodexControls'
import { Modal } from './Modal'

interface WorkspaceTextSearchProps {
  open: boolean
  files: Readonly<Record<string, string>>
  currentPath: string | null
  onClose: () => void
  onSelect: (match: WorkspaceMatch) => void
}

export function WorkspaceTextSearch({ open, files, currentPath, onClose, onSelect }: WorkspaceTextSearchProps) {
  const queryRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) queryRef.current?.focus()
  }, [open])

  return (
    <Modal open={open} onClose={onClose} className="workspace-search-modal" labelledBy="workspace-search-heading">
      {open && <SearchContent files={files} currentPath={currentPath} queryRef={queryRef} onClose={onClose} onSelect={onSelect} />}
    </Modal>
  )
}

function extension(path: string) {
  const name = path.slice(path.lastIndexOf('/') + 1)
  const dot = name.lastIndexOf('.')
  return dot > 0 ? name.slice(dot + 1) : 'other'
}

function SearchContent({ files, currentPath, queryRef, onClose, onSelect }: Omit<WorkspaceTextSearchProps, 'open'> & { queryRef: Ref<HTMLInputElement> }) {
  const [query, setQuery] = useState('')
  const [scope, setScope] = useState('project')
  const [fileType, setFileType] = useState('all')
  const entries = Object.entries(files)
  const fileTypes = [...new Set(entries.map(([path]) => extension(path)))].sort()
  const term = query.trim()
  const matches = findWorkspaceMatches(entries.filter(([path]) => (
    (scope !== 'current' || path === currentPath) && (fileType === 'all' || extension(path) === fileType)
  )), term)

  return (
    <section className="workspace-search">
      <header className="workspace-search__header">
        <h2 id="workspace-search-heading">搜索文件内容</h2>
        <button type="button" className="workspace-search__close" aria-label="关闭文件搜索" onClick={onClose}><X size={18} aria-hidden="true" /></button>
      </header>
      <div className="workspace-search__fields" role="search" aria-labelledby="workspace-search-heading">
        <label className="workspace-search__query">
          <Search size={17} aria-hidden="true" />
          <input
            type="search"
            ref={queryRef}
            autoFocus
            aria-label="搜索文本"
            placeholder="输入要查找的文字"
            value={query}
            onChange={(event) => setQuery(event.currentTarget.value)}
            onKeyDown={(event) => {
              if (event.key !== 'Enter' || event.nativeEvent.isComposing || !matches[0]) return
              event.preventDefault()
              onSelect(matches[0])
            }}
          />
        </label>
        <div className="workspace-search__field">
          <span>范围</span>
          <CodexSelect
            ariaLabel="搜索范围"
            variant="compact"
            value={scope}
            onChange={setScope}
            options={[
              { value: 'project', label: '所有示例文件' },
              { value: 'current', label: '当前文件', disabled: !currentPath },
            ]}
          />
        </div>
        <div className="workspace-search__field">
          <span>文件类型</span>
          <CodexSelect
            ariaLabel="文件类型"
            variant="compact"
            value={fileType}
            onChange={setFileType}
            options={[
              { value: 'all', label: '所有类型' },
              ...fileTypes.map((type) => ({ value: type, label: type === 'other' ? '其他' : `.${type}` })),
            ]}
          />
        </div>
      </div>
      <p className="workspace-search__status" role="status">
        {!term ? '可搜索工作区中的示例内容。' : matches.length ? `${matches.length} 行匹配` : '未找到匹配的文本。'}
      </p>
      {matches.length > 0 && (
        <ul className="workspace-search__results" aria-label="匹配结果">
          {matches.map(({ path, line, text, start, length }) => (
            <li key={`${path}:${line}`}>
              <button type="button" onClick={() => onSelect({ path, line, start, length })}>
                <span className="workspace-search__location"><strong>{path}</strong><span>第 {line} 行</span></span>
                <span className="workspace-search__snippet"><HighlightedMatch text={text} start={start} length={length} /></span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export function HighlightedMatch({ text, start, length }: { text: string; start: number; length: number }) {
  return <>{text.slice(0, start)}<mark>{text.slice(start, start + length)}</mark>{text.slice(start + length)}</>
}
