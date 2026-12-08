import { useState } from 'react'
import {
  Columns2,
  ExternalLink,
  FileCode2,
  FileText,
  Folders,
  MoreHorizontal,
  RefreshCw,
  Search,
  Undo2,
  WrapText,
  X,
} from 'lucide-react'
import { fileContents, previousFileContents } from '../lib/workspace-files'
import { CodexSelect } from './CodexControls'

export type DiffLayout = 'unified' | 'split'
type DiffScope = 'unstaged' | 'staged' | 'all'

interface DiffLine {
  number: number
  text: string
}

interface DiffBlock {
  changed: boolean
  before: DiffLine[]
  after: DiffLine[]
}

function compareLines(previous: string, current: string) {
  const before = previous ? previous.split(/\r?\n/) : []
  const after = current ? current.split(/\r?\n/) : []
  const common = Array.from({ length: before.length + 1 }, () => new Uint32Array(after.length + 1))

  // Find the common lines first so separated edits keep their original context.
  for (let oldIndex = before.length - 1; oldIndex >= 0; oldIndex--) {
    for (let newIndex = after.length - 1; newIndex >= 0; newIndex--) {
      common[oldIndex][newIndex] = before[oldIndex] === after[newIndex]
        ? 1 + common[oldIndex + 1][newIndex + 1]
        : Math.max(common[oldIndex + 1][newIndex], common[oldIndex][newIndex + 1])
    }
  }

  const blocks: DiffBlock[] = []
  let oldIndex = 0
  let newIndex = 0
  while (oldIndex < before.length || newIndex < after.length) {
    const shared = oldIndex < before.length && newIndex < after.length && before[oldIndex] === after[newIndex]
    const changed = !shared
    let block = blocks.at(-1)
    if (!block || block.changed !== changed) {
      block = { changed, before: [], after: [] }
      blocks.push(block)
    }
    const takeBefore = oldIndex < before.length && (
      newIndex === after.length || common[oldIndex + 1][newIndex] >= common[oldIndex][newIndex + 1]
    )
    if (shared || takeBefore) {
      block.before.push({ number: oldIndex + 1, text: before[oldIndex++] })
    }
    if (shared || !takeBefore) {
      block.after.push({ number: newIndex + 1, text: after[newIndex++] })
    }
  }
  return blocks
}

function buildComparison(path: string, previous: string) {
  const blocks = compareLines(previous, fileContents[path] ?? '')
  const changed = blocks.filter((block) => block.changed)
  return {
    blocks,
    added: changed.reduce((count, block) => count + block.after.length, 0),
    removed: changed.reduce((count, block) => count + block.before.length, 0),
  }
}

const comparisons = new Map(Object.entries(previousFileContents).map(([path, previous]) => [path, buildComparison(path, previous)]))
export const changedFilePaths = [...comparisons.keys()]

interface WorkspaceDiffProps {
  path: string
  layout: DiffLayout
  onLayoutChange?: (layout: DiffLayout) => void
  onOpenChanges?: () => void
  hideToolbar?: boolean
}

export function WorkspaceDiff({ path, layout, onLayoutChange, onOpenChanges, hideToolbar = false }: WorkspaceDiffProps) {
  const diff = comparisons.get(path)
  return (
    <section className="workspace-diff" aria-label={`${path} 的更改`}>
      {!hideToolbar && (
        <header className="workspace-diff__toolbar">
          <div className="workspace-diff__summary">
            <strong>{path}</strong>
            {diff && (
              <span className="workspace-diff__stats" aria-label={`新增 ${diff.added} 行，删除 ${diff.removed} 行`}>
                <span>+{diff.added}</span><span>−{diff.removed}</span>
              </span>
            )}
          </div>
          <div className="workspace-diff__actions">
            {diff && onLayoutChange && (
              <CodexSelect
                ariaLabel="差异视图"
                variant="compact"
                value={layout}
                onChange={(next) => onLayoutChange(next as DiffLayout)}
                options={[
                  { value: 'unified', label: '统一显示' },
                  { value: 'split', label: '并排比较' },
                ]}
              />
            )}
            {onOpenChanges && <button type="button" onClick={onOpenChanges}>所有更改</button>}
          </div>
        </header>
      )}
      {diff ? (
        <div className="workspace-diff__scroll" role="region" tabIndex={0} aria-label="差异内容">
          {layout === 'split' ? <SplitTable blocks={diff.blocks} /> : <UnifiedTable blocks={diff.blocks} />}
        </div>
      ) : <p className="workspace-diff__empty">此文件没有示例变更。</p>}
    </section>
  )
}

interface WorkspaceChangesProps extends Omit<WorkspaceDiffProps, 'onOpenChanges' | 'hideToolbar'> {
  onSelectPath: (path: string) => void
  onOpenFile?: (path: string) => void
  onAction?: (message: string) => void
}

export function WorkspaceChanges({ path, layout, onLayoutChange, onSelectPath, onOpenFile, onAction }: WorkspaceChangesProps) {
  const [scope, setScope] = useState<DiffScope>('unstaged')
  const [filterQuery, setFilterQuery] = useState('')
  const [filterOpen, setFilterOpen] = useState(true)
  const [wrapLines, setWrapLines] = useState(false)

  const scopedFiles = scope === 'staged' ? [] : changedFilePaths
  const normalizedFilter = filterQuery.trim().toLowerCase()
  const filteredFiles = normalizedFilter
    ? scopedFiles.filter((filePath) => filePath.toLowerCase().includes(normalizedFilter))
    : scopedFiles
  const activeFile = filteredFiles.includes(path) ? path : filteredFiles[0]

  return (
    <section className="workspace-changes" aria-label="工作区变更">
      <header className="workspace-changes__toolbar">
        <CodexSelect
          ariaLabel="更改范围"
          className="workspace-changes__scope-select"
          value={scope}
          onChange={(next) => setScope(next as DiffScope)}
          options={[
            { value: 'unstaged', label: '未暂存' },
            { value: 'staged', label: '已暂存' },
            { value: 'all', label: '全部更改' },
          ]}
        />
        <div className="workspace-changes__tools">
          <button
            type="button"
            className="workspace-changes__icon-btn"
            aria-label="重置筛选并选中首项"
            title="重置筛选"
            onClick={() => {
              setFilterQuery('')
              if (changedFilePaths[0]) onSelectPath(changedFilePaths[0])
              onAction?.('已重置更改筛选')
            }}
          >
            <MoreHorizontal size={15} strokeWidth={1.6} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="workspace-changes__icon-btn"
            aria-label="打开选中文件"
            title="打开选中文件"
            disabled={!activeFile}
            onClick={() => activeFile && onOpenFile?.(activeFile)}
          >
            <ExternalLink size={15} strokeWidth={1.6} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="workspace-changes__icon-btn"
            aria-label="刷新工作区更改"
            title="刷新更改"
            onClick={() => onAction?.('已刷新工作区更改')}
          >
            <RefreshCw size={14} strokeWidth={1.6} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="workspace-changes__icon-btn"
            aria-label="切换到未暂存"
            title="回到未暂存更改"
            onClick={() => {
              setScope('unstaged')
              onAction?.('已切换到未暂存视图')
            }}
          >
            <Undo2 size={14} strokeWidth={1.6} aria-hidden="true" />
          </button>
          <button
            type="button"
            className={`workspace-changes__icon-btn${layout === 'split' ? ' is-active' : ''}`}
            aria-label={layout === 'split' ? '切换为统一显示' : '切换为并排比较'}
            title={layout === 'split' ? '统一显示' : '并排比较'}
            aria-pressed={layout === 'split'}
            onClick={() => onLayoutChange?.(layout === 'split' ? 'unified' : 'split')}
          >
            <Columns2 size={14} strokeWidth={1.6} aria-hidden="true" />
          </button>
          <button
            type="button"
            className={`workspace-changes__icon-btn${wrapLines ? ' is-active' : ''}`}
            aria-label={wrapLines ? '关闭自动换行' : '开启自动换行'}
            title={wrapLines ? '关闭自动换行' : '开启自动换行'}
            aria-pressed={wrapLines}
            onClick={() => setWrapLines((current) => !current)}
          >
            <WrapText size={14} strokeWidth={1.6} aria-hidden="true" />
          </button>
          <button
            type="button"
            className={`file-toolbar-button file-toolbar-button--files workspace-changes__tree-toggle${filterOpen ? ' is-active' : ''}`}
            aria-label={filterOpen ? '隐藏文件筛选栏' : '显示文件筛选栏'}
            title={filterOpen ? '隐藏文件筛选栏' : '显示文件筛选栏'}
            aria-expanded={filterOpen}
            onClick={() => setFilterOpen((current) => !current)}
          >
            <Folders size={14} strokeWidth={1.7} aria-hidden="true" />
          </button>
        </div>
      </header>
      <div className="workspace-changes__body">
        <div className={`workspace-changes__main${wrapLines ? ' is-wrap' : ''}`}>
          {activeFile ? (
            <WorkspaceDiff key={activeFile} path={activeFile} layout={layout} onLayoutChange={onLayoutChange} hideToolbar />
          ) : (
            <div className="workspace-changes__empty-state">
              <strong>{scope === 'staged' ? '无已暂存更改' : '无未暂存更改'}</strong>
              <span>代码更改将在此处显示</span>
            </div>
          )}
        </div>
        <aside className="workspace-changes__sidebar" aria-label="变更文件筛选" hidden={!filterOpen}>
          <label className="workspace-changes__filter">
            <Search size={14} strokeWidth={1.6} aria-hidden="true" />
            <input
              value={filterQuery}
              onChange={(event) => setFilterQuery(event.currentTarget.value)}
              placeholder="筛选文件…"
              aria-label="筛选变更文件"
            />
            {filterQuery && (
              <button
                type="button"
                className="workspace-changes__filter-clear"
                aria-label="清除文件筛选"
                onClick={() => setFilterQuery('')}
              >
                <X size={12} aria-hidden="true" />
              </button>
            )}
          </label>
          <div className="workspace-changes__file-list" role="list" aria-label="变更文件列表">
            {filteredFiles.map((filePath) => {
              const stats = comparisons.get(filePath)
              const selected = filePath === activeFile
              const Icon = filePath.endsWith('.css') || filePath.endsWith('.ts') ? FileCode2 : FileText
              return (
                <button
                  key={filePath}
                  type="button"
                  role="listitem"
                  className={`workspace-changes__file-row${selected ? ' is-active' : ''}`}
                  aria-current={selected ? 'true' : undefined}
                  title={filePath}
                  onClick={() => onSelectPath(filePath)}
                >
                  <Icon size={14} aria-hidden="true" />
                  <span className="workspace-changes__file-name">{filePath}</span>
                  {stats && (
                    <span className="workspace-diff__stats" aria-label={`新增 ${stats.added} 删除 ${stats.removed}`}>
                      <span>+{stats.added}</span><span>−{stats.removed}</span>
                    </span>
                  )}
                </button>
              )
            })}
            {filteredFiles.length === 0 && (
              <p className="workspace-changes__empty-filter" role="status">没有匹配的文件</p>
            )}
          </div>
        </aside>
      </div>
    </section>
  )
}

function UnifiedTable({ blocks }: { blocks: DiffBlock[] }) {
  return (
    <table className="workspace-diff__table workspace-diff__table--unified" aria-label="统一差异">
      <thead>
        <tr><th scope="col">原行</th><th scope="col">新行</th><th scope="col">文件内容</th></tr>
      </thead>
      <tbody>
        {blocks.map((block, index) => block.changed
          ? [...block.before.map((line) => <UnifiedRow key={`${index}-before-${line.number}`} before={line} change="removed" />),
             ...block.after.map((line) => <UnifiedRow key={`${index}-after-${line.number}`} after={line} change="added" />)]
          : block.before.map((line, lineIndex) => <UnifiedRow key={`${index}-${line.number}`} before={line} after={block.after[lineIndex]} />))}
      </tbody>
    </table>
  )
}

function UnifiedRow({ before, after, change }: { before?: DiffLine; after?: DiffLine; change?: 'added' | 'removed' }) {
  return (
    <tr data-change={change}>
      <td>{before?.number}</td>
      <td>{after?.number}</td>
      <td>{change && <span className="workspace-diff__sign" aria-label={change === 'added' ? '新增' : '删除'}>{change === 'added' ? '+' : '−'}</span>}
        <code>{after?.text ?? before?.text}</code>
      </td>
    </tr>
  )
}

function SplitTable({ blocks }: { blocks: DiffBlock[] }) {
  return (
    <table className="workspace-diff__table workspace-diff__table--split" aria-label="并排差异">
      <thead>
        <tr><th scope="col">修改前</th><th scope="col">修改后</th></tr>
      </thead>
      <tbody>
        {blocks.flatMap(({ changed, before, after }, index) => Array.from({ length: Math.max(before.length, after.length) }, (_, row) => (
          <tr key={`${index}-${row}`}>
            <SplitCell line={before[row]} change={changed ? 'removed' : undefined} />
            <SplitCell line={after[row]} change={changed ? 'added' : undefined} />
          </tr>
        )))}
      </tbody>
    </table>
  )
}

function SplitCell({ line, change }: { line?: DiffLine; change?: 'added' | 'removed' }) {
  return (
    <td data-change={line ? change : 'empty'}>
      {line && <div className="workspace-diff__split-line">
        <span>{line.number}</span><code>{line.text}</code>
      </div>}
    </td>
  )
}
