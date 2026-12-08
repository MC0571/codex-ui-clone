import {
  ChevronRight,
  Code2,
  Eye,
  FileCode2,
  FileJson,
  FileText,
  Folder,
  Folders,
  GitCompareArrows,
  LocateFixed,
  Search,
} from 'lucide-react'
import { fileContents } from '../../lib/workspace-files'
import type { WorkspaceMatch } from '../../lib/workspace-search'
import { CodexSelect } from '../CodexControls'
import { WorkspaceMarkdown } from '../WorkspaceArtifacts'
import { WorkspaceDiff } from '../WorkspaceDiff'
import { WorkspaceFileActions } from '../WorkspaceFileActions'
import { HighlightedMatch } from '../WorkspaceTextSearch'
import { fileName, filePaths, treeChildren, treeItems, type WorkspaceTab } from './types'
import type { RightTabsController } from './useRightTabsController'
import './right-tabs-overrides.css'

type FileTab = Extract<WorkspaceTab, { kind: 'file' }>

export function FileTabPane({ tab, controller }: { tab: FileTab; controller: RightTabsController }) {
  const {
    currentPath,
    lineMatch,
    searchTerm,
    filter,
    setFilter,
    treeVisible,
    setTreeVisible,
    expandedFolders,
    setExpandedFolders,
    setSearchOpen,
    treeRef,
    updateTab,
    openFile,
    openProjectChanges,
    locateFile,
    copyText,
  } = controller

  const { path, source, showChanges, diffLayout = 'unified' } = tab
  const content = fileContents[path]
  const markdown = path.endsWith('.md')
  const pathSegments = path.split('/')

  function fileRow(entryPath: string, nested = false) {
    const selected = currentPath === entryPath
    return (
      <button
        key={entryPath}
        type="button"
        className={`file-tree-row${nested ? ' file-tree-row--nested' : ''}${selected ? ' is-active' : ''}`}
        data-workspace-file={entryPath}
        aria-current={selected ? 'true' : undefined}
        title={entryPath}
        onClick={() => openFile(entryPath)}
      >
        {renderFileIcon(entryPath)}
        <span>{fileName(entryPath)}</span>
      </button>
    )
  }

  return (
    <>
      <div className="file-toolbar">
        <div className="file-breadcrumb" title={`Northstar / ${path}`}>
          <span>Northstar</span>
          {pathSegments.map((segment, index) => {
            const isLast = index === pathSegments.length - 1
            return (
              <span className="file-breadcrumb__item" key={`${segment}-${index}`}>
                <span className="file-breadcrumb__sep" aria-hidden="true">/</span>
                {isLast ? <strong>{segment}</strong> : <span>{segment}</span>}
              </span>
            )
          })}
        </div>
        <div className="file-toolbar__actions">
          <button
            type="button"
            className={`file-toolbar-pill${showChanges ? ' is-active' : ''}`}
            aria-expanded={Boolean(showChanges)}
            onClick={() => updateTab({ ...tab, showChanges: !showChanges })}
          >
            <GitCompareArrows size={13} strokeWidth={1.65} aria-hidden="true" />
            <span>{showChanges ? '隐藏更改' : '显示更改'}</span>
          </button>
          <button type="button" className="file-toolbar-button" aria-label="在文件中搜索" title="在文件中搜索" aria-haspopup="dialog" onClick={() => setSearchOpen(true)}><Search size={14} strokeWidth={1.6} aria-hidden="true" /></button>
          {markdown && (
            <CodexSelect
              ariaLabel="选择文件视图"
              variant="compact"
              align="end"
              value={source ? 'source' : 'preview'}
              onChange={(next) => updateTab({ ...tab, source: next === 'source', showChanges: false })}
              options={[
                { value: 'preview', label: '预览', icon: <Eye size={13} strokeWidth={1.65} /> },
                { value: 'source', label: '源代码', icon: <Code2 size={13} strokeWidth={1.65} /> },
              ]}
            />
          )}
          <WorkspaceFileActions path={path} content={content} onCopyPath={() => void copyText(path, '已复制相对路径')} onLocate={() => locateFile(path)} />
          <button
            type="button"
            className={`file-toolbar-button file-toolbar-button--files${treeVisible ? ' is-active' : ''}`}
            aria-label={treeVisible ? '隐藏文件' : '显示文件'}
            aria-expanded={treeVisible}
            aria-controls="file-workspace-tree"
            onClick={() => setTreeVisible((value) => !value)}
          ><Folders size={14} strokeWidth={1.7} aria-hidden="true" /></button>
        </div>
      </div>
      <div className="right-tabs-body">
        {showChanges ? (
          <WorkspaceDiff
            path={path}
            layout={diffLayout}
            onLayoutChange={(layout) => updateTab({ ...tab, diffLayout: layout })}
            onOpenChanges={() => openProjectChanges(path)}
          />
        ) : (
          <article key={path} className={`file-doc${source ? ' file-doc--source' : ''}`} aria-label={fileName(path)}>
            {content === undefined ? <p>此示例文件暂无内容。</p> : source ? <FileSource content={content} match={lineMatch} /> : <WorkspaceMarkdown content={content} />}
            {content !== undefined && (
              <button type="button" className="file-copy-button" aria-label={markdown ? '复制 Markdown' : '复制文件内容'} onClick={() => void copyText(content, '已复制文件内容')}>⧉</button>
            )}
          </article>
        )}
        <aside id="file-workspace-tree" className="file-tree" ref={treeRef} aria-label="示例文件树" hidden={!treeVisible}>
          <div className="file-tree-controls">
            <label className="file-tree-search">
              <Search size={15} aria-hidden="true" />
              <input value={filter} placeholder="筛选文件…" aria-label="筛选文件" onChange={(event) => setFilter(event.currentTarget.value)} />
            </label>
            <button type="button" className="file-toolbar-button" aria-label="在文件树中定位已打开的文件" title="定位当前文件" onClick={() => locateFile(path)}>
              <LocateFixed size={16} aria-hidden="true" />
            </button>
          </div>
          <div className="file-tree-list">
            {searchTerm ? (
              <>
                {filePaths.filter((entry) => entry.toLowerCase().includes(searchTerm)).map((entry) => fileRow(entry))}
                {!filePaths.some((entry) => entry.toLowerCase().includes(searchTerm)) && <p className="right-tabs-empty" role="status">没有匹配的文件。</p>}
              </>
            ) : treeItems.map(({ name, folder }) => {
              if (!folder) return fileRow(name)
              const children = treeChildren[name] ?? []
              const isExpanded = expandedFolders.includes(name)
              return (
                <div className="file-tree-branch" key={name}>
                  <button
                    type="button"
                    className="file-tree-row"
                    aria-expanded={isExpanded}
                    onClick={() => setExpandedFolders((current) => isExpanded ? current.filter((item) => item !== name) : [...current, name])}
                  >
                    <ChevronRight size={13} className={isExpanded ? 'is-open' : ''} aria-hidden="true" />
                    <Folder size={15} aria-hidden="true" />
                    <span>{name}</span>
                  </button>
                  {isExpanded && (children.length ? children.map((entry) => fileRow(entry, true)) : <p className="right-tabs-empty">暂无示例文件</p>)}
                </div>
              )
            })}
          </div>
        </aside>
      </div>
    </>
  )
}

function renderFileIcon(path: string) {
  if (path.endsWith('.ts') || path.endsWith('.tsx') || path.endsWith('.css')) {
    return <FileCode2 size={14} className="file-icon--code" aria-hidden="true" />
  }
  if (path.endsWith('.toml') || path.endsWith('.json') || path.endsWith('.lock')) {
    return <FileJson size={14} className="file-icon--config" aria-hidden="true" />
  }
  return <FileText size={14} className="file-icon--doc" aria-hidden="true" />
}

function FileSource({ content, match }: { content: string; match?: WorkspaceMatch }) {
  return (
    <pre className="file-source"><code>
      {content.split(/\r?\n/).map((text, index) => {
        const line = index + 1
        const active = match?.line === line
        return (
          <span className="file-source__line" key={line} data-search-match={active || undefined} tabIndex={active ? -1 : undefined}>
            <span className="file-source__number" aria-hidden="true">{line}</span>
            <span>{active ? <HighlightedMatch text={text} start={match.start} length={match.length} /> : text}{'\n'}</span>
          </span>
        )
      })}
    </code></pre>
  )
}
