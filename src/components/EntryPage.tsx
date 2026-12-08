import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import {
  Bell,
  ChevronDown,
  FileSpreadsheet,
  FileText,
  Folder,
  Globe2,
  Image,
  Layers,
  LayoutGrid,
  List,
  MoreHorizontal,
  Presentation,
  Search,
  Sparkles,
  Upload,
  Workflow,
} from 'lucide-react'
import { libraryTabs, type LibraryDoc } from '../lib/entries'
import { blankPage, blankSlides, getLibraryDraft, libraryTypeLabels, type DemoLibrary, type LibraryDraft, type LibraryEntry, type LibraryItem } from '../lib/library-workspace'
import { LibraryDocument, LibraryDraftPreview } from './LibraryDocument'
import { LibraryTemplateDialog } from './LibraryTemplates'
import { Modal } from './Modal'
import './entry-overrides.css'

interface EntryPageProps {
  entry: LibraryEntry
  workspace: DemoLibrary
  onAction?: (message: string) => void
}

export function EntryPage(props: EntryPageProps) {
  return <main className="main-panel entry-main"><LibraryPage key={props.entry} {...props} /></main>
}

function LibraryPage({ entry, workspace, onAction }: EntryPageProps) {
  const sites = entry === 'sites'
  const {
    docs,
    setDocs,
    trashedDocs,
    collection,
    selectCollection,
    opened,
    setOpened,
    trashDoc,
    restoreDoc,
    purgeDoc,
    emptyTrash,
    togglePin,
    createEntryDoc,
    notifications,
    markAllNotificationsRead,
    markNotificationRead,
  } = workspace
  const [siteInspector, setSiteInspector] = useState<{ mode: 'analytics' | 'settings' | 'share'; doc: LibraryItem } | null>(null)
  const uploadInputRef = useRef<HTMLInputElement>(null)
  const openedDoc = opened?.entry === entry ? docs.find((doc) => doc.id === opened.id) : undefined
  const [activeTab, setActiveTab] = useState<string>(sites ? '站点' : '推荐')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list')
  const [search, setSearch] = useState('')
  const [createMenu, setCreateMenu] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [rowMenu, setRowMenu] = useState<string | null>(null)
  const [selectedDoc, setSelectedDoc] = useState<LibraryItem | null>(null)
  const [renameTarget, setRenameTarget] = useState<LibraryDoc | null>(null)
  const [renameValue, setRenameValue] = useState('')
  const [templateOpen, setTemplateOpen] = useState(false)
  const [trashOpen, setTrashOpen] = useState(false)
  const searchRef = useRef<HTMLInputElement>(null)
  const createRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.defaultPrevented) {
        setCreateMenu(false)
        setNotificationsOpen(false)
        setRowMenu(null)
      }
    }
    const onCollection = () => {
      setActiveTab(sites ? '站点' : '推荐')
      setRowMenu(null)
      setTrashOpen(false)
    }
    const onCreate = () => { setOpened(null); setTrashOpen(false); setCreateMenu(true) }
    const onNotify = () => { setOpened(null); setTrashOpen(false); setNotificationsOpen(true) }
    const onTrash = () => { setOpened(null); setTrashOpen(true) }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('codex:library-collection', onCollection)
    window.addEventListener('codex:library-create', onCreate)
    window.addEventListener('codex:library-notify', onNotify)
    window.addEventListener('codex:library-trash', onTrash)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('codex:library-collection', onCollection)
      window.removeEventListener('codex:library-create', onCreate)
      window.removeEventListener('codex:library-notify', onNotify)
      window.removeEventListener('codex:library-trash', onTrash)
    }
  }, [setOpened, sites])

  const kindByTab: Record<string, string | null> = { 推荐: null, 全部: null, 页面: 'page', 幻灯片: 'slide', 电子表格: 'sheet', 图像: 'image', 站点: 'site' }
  const kind = kindByTab[activeTab]
  const entryDocs = sites ? docs.filter((doc) => doc.kind === 'site') : docs
  const collectionDocs = collection === '全部'
    ? entryDocs
    : collection === '你的条目'
      ? entryDocs.filter((doc) => doc.owner === '你')
      : collection === '与你共享'
        ? entryDocs.filter((doc) => doc.owner !== '你')
        : collection === '回收站'
          ? trashedDocs
          : []
  const sortedDocs = [...collectionDocs].sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)))
  const visibleDocs = sortedDocs
    .filter((doc) => !kind || doc.kind === kind)
    .filter((doc) => `${doc.title} ${doc.meta}`.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()))
  const heading = collection
  const previewDraft = selectedDoc ? getLibraryDraft(selectedDoc) : undefined
  const unreadNotifCount = notifications.filter((n) => n.unread).length
  const emptyMessage = collection === '与你共享'
    ? '暂时没有与你共享的内容'
    : collection === 'Google Drive'
      ? 'Google Drive 中暂无同步文件（可在设置 -> 连接中关联账户）'
      : search ? `没有与“${search}”匹配的结果。` : '暂无内容'

  function handleFileUpload(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.currentTarget.files ?? [])
    if (!files.length) return
    files.forEach((file) => {
      const lower = file.name.toLowerCase()
      const kind: LibraryDoc['kind'] = lower.match(/\.(png|jpg|jpeg|webp|gif|svg)$/)
        ? 'image'
        : lower.match(/\.(csv|xlsx)$/)
          ? 'sheet'
          : 'page'
      createEntryDoc(entry, file.name, kind, `# ${file.name}\n\n上传大小：${Math.max(1, Math.round(file.size / 1024))} KB`)
    })
    onAction?.(`已导入 ${files.length} 个文件到资料库`)
    event.currentTarget.value = ''
  }
  function openDocument(doc: LibraryItem) {
    setSelectedDoc(null)
    setOpened({ entry, id: doc.id })
  }

  function createDocument(title: string, draft: LibraryDraft) {
    setCreateMenu(false)
    setTemplateOpen(false)
    setSearch('')
    setTrashOpen(false)
    setActiveTab(libraryTypeLabels[draft.kind])
    workspace.create(entry, title, draft)
  }

  function openTemplates() {
    setCreateMenu(false)
    createRef.current?.focus({ preventScroll: true })
    setTemplateOpen(true)
  }

  function runRowCommand(command: string, doc: LibraryItem) {
    setRowMenu(null)
    if (command === '打开' || command === '编辑') {
      openDocument(doc)
      return
    }
    if (command === '置顶' || command === '取消置顶') {
      togglePin(doc.id)
      onAction?.(`${doc.pinned ? '已取消置顶' : '已置顶'}：${doc.title}`)
      return
    }
    if (command === '复制链接') {
      navigator.clipboard?.writeText(`${window.location.origin}/#doc=${doc.id}`).catch(() => {})
      onAction?.(`已复制「${doc.title}」的链接`)
      return
    }
    if (command === '在浏览器中打开') {
      openDocument(doc)
      onAction?.(`已在工作区预览中打开站点「${doc.title}」`)
      return
    }
    if (command === '分析') {
      setSiteInspector({ mode: 'analytics', doc })
      return
    }
    if (command === '设置') {
      setSiteInspector({ mode: 'settings', doc })
      return
    }
    if (command === '共享') {
      setSiteInspector({ mode: 'share', doc })
      return
    }
    if (command === '重命名') {
      setRenameTarget(doc)
      setRenameValue(doc.title)
      return
    }
    if (command === '移动到…') {
      setDocs((current) =>
        current.map((item) =>
          item.id === doc.id
            ? { ...item, owner: item.owner === '你' ? 'Northstar 团队' : '你' }
            : item,
        ),
      )
      onAction?.(`已切换「${doc.title}」所属空间`)
      return
    }
    if (command === '删除') {
      trashDoc(doc.id)
      onAction?.(`已移至回收站：${doc.title}`)
      return
    }
    if (command === '下载') {
      const url = URL.createObjectURL(new Blob([`${doc.title}\n\n${doc.meta}`], { type: 'text/plain;charset=utf-8' }))
      const link = document.createElement('a')
      link.href = url
      link.download = `${doc.title.replace(/\.[^.]+$/, '')}.txt`
      link.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
      onAction?.(`已下载：${doc.title}`)
      return
    }
    onAction?.(`${command}：${doc.title}`)
  }

  function saveRename() {
    if (!renameTarget || !renameValue.trim()) return
    setDocs((current) => current.map((item) => item.id === renameTarget.id ? { ...item, title: renameValue.trim() } : item))
    onAction?.(`已重命名为：${renameValue.trim()}`)
    setRenameTarget(null)
  }

  if (openedDoc) {
    return <LibraryDocument
      doc={openedDoc}
      onBack={() => {
        setOpened(null)
        setTrashOpen(false)
        window.requestAnimationFrame(() => {
          const target = document.getElementById(`library-preview-${openedDoc.id}`) ?? searchRef.current
          target?.focus({ preventScroll: true })
        })
      }}
      onEdit={(title, draft) => setDocs((current) => current.map((item) => item.id === openedDoc.id ? { ...item, title, draft } : item))}
      onAction={onAction}
    />
  }

  if (trashOpen || collection === '回收站') {
    return (
      <div className="library-page">
        <header className="library-header">
          <h1>回收站</h1>
          <div className="library-header__actions">
            <button
              type="button"
              className="settings-secondary-button"
              onClick={() => {
                setTrashOpen(false)
                if (collection === '回收站') selectCollection('全部')
              }}
            >
              返回
            </button>
            <button
              type="button"
              className="create-button"
              disabled={trashedDocs.length === 0}
              onClick={() => {
                emptyTrash()
                onAction?.('已清空回收站')
              }}
            >
              清空回收站
            </button>
          </div>
        </header>
        {trashedDocs.length === 0 ? (
          <div className="library-empty">回收站中没有内容。</div>
        ) : (
          <div className="library-list">
            {trashedDocs.map((doc) => (
              <div className="library-row" key={doc.id}>
                <span className="library-row__gutter" />
                <div className="library-row__icon"><LibraryFileIcon kind={doc.kind} /></div>
                <div className="library-row__content">
                  <strong>{doc.title}</strong>
                  <small>{doc.meta}</small>
                </div>
                <div className="library-trash-actions">
                  <button
                    type="button"
                    className="settings-secondary-button"
                    onClick={() => {
                      restoreDoc(doc.id)
                      onAction?.(`已恢复：${doc.title}`)
                    }}
                  >
                    恢复
                  </button>
                  <button
                    type="button"
                    className="settings-secondary-button is-danger"
                    onClick={() => {
                      purgeDoc(doc.id)
                      onAction?.(`已彻底删除：${doc.title}`)
                    }}
                  >
                    彻底删除
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="library-page">
      <input ref={uploadInputRef} type="file" multiple hidden onChange={handleFileUpload} />
      <header className="library-header">
        <h1>{heading}</h1>
        <div className="library-header__actions">
          <label className="library-search">
            <Search size={16} strokeWidth={1.7} />
            <input ref={searchRef} value={search} onChange={(event) => setSearch(event.target.value)} placeholder={sites && activeTab === '站点' ? '搜索站点' : '搜索'} aria-label="搜索" />
          </label>
          <div className="library-create-wrap">
            <button type="button" className="create-button" ref={createRef} aria-expanded={createMenu} onClick={() => setCreateMenu((value) => !value)}>创建<ChevronDown size={14} strokeWidth={1.8} /></button>
            {createMenu && (
              <>
                <button type="button" className="header-menu-scrim" aria-label="关闭创建菜单" onClick={() => setCreateMenu(false)} />
                <div className="library-create-menu popover-card" role="menu">
                  <button type="button" role="menuitem" className="library-create-menu__row" onClick={openTemplates}><LayoutGrid size={18} aria-hidden="true" />从模板开始</button>
                  <div className="library-create-menu__divider" role="separator" />
                  <button type="button" role="menuitem" className="library-create-menu__row" onClick={() => createDocument(blankPage.title, blankPage.draft)}><FileText size={18} aria-hidden="true" />页面</button>
                  <button type="button" role="menuitem" className="library-create-menu__row" onClick={() => createDocument(blankSlides.title, blankSlides.draft)}><Presentation size={18} aria-hidden="true" />幻灯片</button>
                  <button
                    type="button"
                    role="menuitem"
                    disabled
                    className="library-create-menu__row is-disabled"
                  >
                    <FileSpreadsheet size={18} aria-hidden="true" />
                    <span>电子表格</span>
                    <span className="library-create-menu__badge">即将推出</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className="library-create-menu__row"
                    onClick={() => {
                      setCreateMenu(false)
                      createEntryDoc('sites', '新建演示站点', 'site', '# 新建站点草稿\n\n包含页首导航、产品卡片与响应式页脚占位。')
                    }}
                  >
                    <Globe2 size={18} aria-hidden="true" />站点
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className="library-create-menu__row"
                    onClick={() => {
                      setCreateMenu(false)
                      createEntryDoc(entry, '高保真界面视觉参考图', 'image', '提示词：Codex monochrome minimal workspace screenshot reference')
                    }}
                  >
                    <Image size={18} aria-hidden="true" />图像
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className="library-create-menu__row"
                    onClick={() => {
                      setCreateMenu(false)
                      createEntryDoc(entry, '新建文件夹', 'page', '# 新建文件夹\n\n用于归档与整理相关文档与页面。')
                    }}
                  >
                    <Folder size={18} aria-hidden="true" />文件夹
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className="library-create-menu__row"
                    onClick={() => {
                      setCreateMenu(false)
                      createEntryDoc(entry, '新建资料空间', 'page', '# 新建资料空间\n\n用于归档同类文档与工作区链接。')
                    }}
                  >
                    <Layers size={18} aria-hidden="true" />资料空间
                  </button>
                  <div className="library-create-menu__divider" role="separator" />
                  <button
                    type="button"
                    role="menuitem"
                    className="library-create-menu__row"
                    onClick={() => {
                      setCreateMenu(false)
                      uploadInputRef.current?.click()
                    }}
                  >
                    <Upload size={18} aria-hidden="true" />上传文件
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className="library-create-menu__row"
                    onClick={() => {
                      setCreateMenu(false)
                      createEntryDoc(entry, 'Prism 导入演示稿', 'page', '# Prism 导入\n\n已导入结构化大纲与交互规格摘要。')
                    }}
                  >
                    <Sparkles size={18} aria-hidden="true" />从 Prism 导入
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className="library-create-menu__row"
                    onClick={() => {
                      setCreateMenu(false)
                      createEntryDoc(entry, '插件连接数据源', 'page', '# 连接插件数据源\n\n已绑定 GitHub 与 Google Drive 只读同步源。')
                    }}
                  >
                    <Workflow size={18} aria-hidden="true" />
                    <span>连接插件</span>
                    <span className="library-create-menu__dots" aria-hidden="true">
                      <i style={{ background: '#ea4335' }} />
                      <i style={{ background: '#24292f' }} />
                      <i style={{ background: '#4285f4' }} />
                    </span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      <div className="library-tabs" aria-label="资料类型">
        {libraryTabs.map((tab) => <button type="button" key={tab} className={`library-tab${activeTab === tab ? ' is-active' : ''}`} onClick={() => setActiveTab(tab)}>{tab}</button>)}
        <div className="library-view-toggle">
          <button type="button" className={`library-view-button${viewMode === 'grid' ? ' is-active' : ''}`} aria-label="网格视图" onClick={() => setViewMode('grid')}><LayoutGrid size={16} /></button>
          <button type="button" className={`library-view-button${viewMode === 'list' ? ' is-active' : ''}`} aria-label="列表视图" onClick={() => setViewMode('list')}><List size={16} /></button>
        </div>
      </div>

      <div className={`library-list${viewMode === 'grid' ? ' is-grid' : ''}`}>
        {visibleDocs.map((doc) => {
          const isSite = doc.kind === 'site'
          const rowCommands = isSite
            ? [doc.pinned ? '取消置顶' : '置顶', '共享', '复制链接', '在浏览器中打开', '编辑', '分析', '设置', '删除']
            : [doc.pinned ? '取消置顶' : '置顶', '打开', '重命名', '复制链接', '移动到…', '下载', '删除']
          return (
            <div className={`library-row${rowMenu === doc.id ? ' is-menu-open' : ''}`} key={doc.id} onClick={() => setSelectedDoc(doc)}>
              {viewMode === 'grid' ? (
                <button type="button" className="library-grid-open" id={`library-preview-${doc.id}`} onClick={(event) => {
                  event.stopPropagation()
                  setSelectedDoc(doc)
                }}>
                  <div className="library-grid-preview">
                    <LibraryGridThumb doc={doc} />
                  </div>
                  <span className="library-grid-title">{doc.title.trim() || '未命名资料'}</span>
                </button>
              ) : (
                <>
                  <span className="library-row__gutter" />
                  <div className="library-row__icon"><LibraryFileIcon kind={doc.kind} /></div>
                  <button type="button" className="library-row__content library-row__open" id={`library-preview-${doc.id}`} onClick={(event) => {
                    event.stopPropagation()
                    setSelectedDoc(doc)
                  }}>
                    <span className="library-row__title">{doc.title.trim() || '未命名资料'}</span>
                    <span className="library-row__meta">{isSite ? `站点 · ${doc.meta}` : doc.meta}</span>
                  </button>
                  <div className="library-row__owner"><span className="library-avatar">你</span><span>你</span></div>
                </>
              )}
              <div className="library-row__more-wrap">
                <button type="button" className="library-row__more" aria-label="更多" onClick={(event) => { event.stopPropagation(); setRowMenu(rowMenu === doc.id ? null : doc.id) }}><MoreHorizontal size={17} /></button>
                {rowMenu === doc.id && <div className="library-row-menu popover-card" onClick={(event) => event.stopPropagation()}>
                  {rowCommands.map((item) => <button type="button" key={item} className={`library-row-menu__row${item === '删除' ? ' is-danger' : ''}`} onClick={() => runRowCommand(item, doc)}>{item}</button>)}
                </div>}
              </div>
            </div>
          )
        })}
        {!visibleDocs.length && <div className="library-empty" role="status">{emptyMessage}</div>}
      </div>

      <Modal open={Boolean(selectedDoc)} onClose={() => setSelectedDoc(null)} className="document-preview-modal" labelledBy="library-preview-title">
        {selectedDoc && <div className="document-preview">
          <div className="document-preview__header"><LibraryFileIcon kind={selectedDoc.kind} /><div><strong id="library-preview-title">{selectedDoc.title}</strong><small>{selectedDoc.meta} · {selectedDoc.owner}</small></div></div>
          <div className="document-preview__body">
            {previewDraft ? <LibraryDraftPreview draft={previewDraft} /> : <p>{selectedDoc.meta}</p>}
          </div>
          <div className="document-preview__actions">
            <button type="button" className="settings-secondary-button" onClick={() => setSelectedDoc(null)}>关闭</button>
            <button type="button" className="primary-button" onClick={() => openDocument(selectedDoc)}>打开</button>
          </div>
        </div>}
      </Modal>

      <Modal open={Boolean(renameTarget)} onClose={() => setRenameTarget(null)} className="edit-field-modal">
        <div className="edit-field-dialog">
          <h2>重命名</h2>
          <input autoFocus value={renameValue} onChange={(event) => setRenameValue(event.target.value)} aria-label="名称" />
          <div className="document-preview__actions"><button type="button" className="settings-secondary-button" onClick={() => setRenameTarget(null)}>取消</button><button type="button" className="primary-button" disabled={!renameValue.trim()} onClick={saveRename}>重命名</button></div>
        </div>
      </Modal>

      <Modal open={Boolean(siteInspector)} onClose={() => setSiteInspector(null)} className="document-preview-modal">
        {siteInspector && (
          <div className="document-preview">
            <div className="document-preview__header">
              <LibraryFileIcon kind={siteInspector.doc.kind} />
              <div>
                <strong>
                  {siteInspector.doc.title} · {siteInspector.mode === 'analytics' ? '访问分析' : siteInspector.mode === 'settings' ? '站点设置' : '共享与权限'}
                </strong>
                <small>{siteInspector.doc.meta}</small>
              </div>
            </div>
            <div className="document-preview__body">
              {siteInspector.mode === 'analytics' ? (
                <div className="changes-list">
                  <div className="changes-row"><span>近 7 日访问量（本地模拟）</span><strong>1,248 PV</strong></div>
                  <div className="changes-row"><span>平均停留时长</span><strong>03m 42s</strong></div>
                  <div className="changes-row"><span>移动端占比</span><strong>34%</strong></div>
                </div>
              ) : siteInspector.mode === 'settings' ? (
                <div className="changes-list">
                  <div className="changes-row"><span>可见性</span><strong>仅当前演示工作区成员可见</strong></div>
                  <div className="changes-row"><span>预览路由</span><strong>{`/sites/${siteInspector.doc.id}`}</strong></div>
                  <div className="changes-row"><span>搜索索引</span><strong>已启用本地全文检索</strong></div>
                </div>
              ) : (
                <div className="changes-list">
                  <div className="changes-row"><span>共享链接</span><strong>{`${window.location.origin}/#doc=${siteInspector.doc.id}`}</strong></div>
                  <div className="changes-row"><span>协作者权限</span><strong>允许评论与查看源码</strong></div>
                </div>
              )}
            </div>
            <div className="document-preview__actions">
              <button type="button" className="settings-secondary-button" onClick={() => setSiteInspector(null)}>关闭</button>
              <button
                type="button"
                className="primary-button"
                onClick={() => {
                  const target = siteInspector.doc
                  setSiteInspector(null)
                  openDocument(target)
                }}
              >
                编辑内容
              </button>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={notificationsOpen} onClose={() => setNotificationsOpen(false)} className="library-notify-modal" labelledBy="library-notify-title">
        <div className="library-notify-head">
          <Bell size={15} aria-hidden="true" />
          <strong id="library-notify-title">通知（{unreadNotifCount} 未读）</strong>
          {unreadNotifCount > 0 && (
            <button type="button" onClick={() => markAllNotificationsRead()}>
              全部标为已读
            </button>
          )}
        </div>
        {notifications.map((n) => (
          <button
            key={n.id}
            type="button"
            className={`library-notify-item${n.unread ? ' is-unread' : ''}`}
            onClick={() => {
              markNotificationRead(n.id)
              if (n.docId) setOpened({ entry, id: n.docId })
              setNotificationsOpen(false)
            }}
          >
            <span>{n.title}</span>
            <small>{n.meta}</small>
          </button>
        ))}
      </Modal>

      <LibraryTemplateDialog open={templateOpen} onClose={() => setTemplateOpen(false)} onCreate={createDocument} />
    </div>
  )
}

function LibraryGridThumb({ doc }: { doc: LibraryItem }) {
  if (doc.kind === 'site') {
    return (
      <div className="library-grid-thumb library-grid-thumb--site">
        <div className="library-grid-thumb__browser">
          <span className="library-grid-thumb__dots" aria-hidden="true"><i /><i /><i /></span>
          <span className="library-grid-thumb__url">{doc.title}</span>
        </div>
        <div className="library-grid-thumb__hero-card">
          <strong>{doc.title}</strong>
          <small>{doc.meta}</small>
        </div>
        <div className="library-grid-thumb__mini-grid" aria-hidden="true">
          <span /><span /><span />
        </div>
      </div>
    )
  }
  if (doc.kind === 'sheet') {
    return (
      <div className="library-grid-thumb library-grid-thumb--sheet">
        <div className="library-grid-thumb__doc-head">
          <LibraryFileIcon kind={doc.kind} size={15} />
          <span>{doc.title}</span>
        </div>
        <div className="library-grid-thumb__chart" aria-hidden="true">
          <span style={{ height: '42%' }} />
          <span style={{ height: '74%' }} />
          <span style={{ height: '58%' }} />
          <span style={{ height: '90%' }} />
          <span style={{ height: '66%' }} />
        </div>
        <div className="library-grid-thumb__table" aria-hidden="true">
          <span /><span /><span /><span /><span /><span />
        </div>
      </div>
    )
  }
  if (doc.kind === 'slide') {
    return (
      <div className="library-grid-thumb library-grid-thumb--slide">
        <div className="library-grid-thumb__slide-canvas">
          <strong>{doc.title}</strong>
          <div className="library-grid-thumb__slide-cols" aria-hidden="true">
            <span />
            <span />
          </div>
        </div>
        <span className="library-grid-thumb__meta">{doc.meta}</span>
      </div>
    )
  }
  if (doc.kind === 'image') {
    return (
      <div className="library-grid-thumb library-grid-thumb--image">
        <div className="library-grid-thumb__art" aria-hidden="true">
          <LibraryFileIcon kind={doc.kind} size={28} />
        </div>
        <span className="library-grid-thumb__meta">{doc.meta}</span>
      </div>
    )
  }
  return (
    <div className="library-grid-thumb library-grid-thumb--doc">
      <div className="library-grid-thumb__doc-head">
        <LibraryFileIcon kind={doc.kind} size={15} />
        <span>{doc.title}</span>
      </div>
      <div className="library-grid-thumb__doc-body">
        <p className="library-grid-thumb__doc-title">{doc.title.replace(/\.[^.]+$/, '')}</p>
        <p className="library-grid-thumb__doc-excerpt">摘要：记录关键决策、执行清单、分工与近期评审结果，供团队同步查阅。</p>
      </div>
      <span className="library-grid-thumb__meta">{doc.meta} · {doc.owner}</span>
    </div>
  )
}

function LibraryFileIcon({ kind, size = 18 }: { kind: string; size?: number }) {
  if (kind === 'sheet') return <FileSpreadsheet size={size} strokeWidth={1.5} color="#17804a" />
  if (kind === 'slide') return <Presentation size={size} strokeWidth={1.5} color="#e25b3d" />
  if (kind === 'image') return <Image size={size} strokeWidth={1.5} color="#7a4bd6" />
  if (kind === 'page') return <FileText size={size} strokeWidth={1.5} color="#5b5bd6" />
  if (kind === 'site') return <Globe2 size={size} strokeWidth={1.5} color="#1b8ddb" />
  return <FileText size={size} strokeWidth={1.5} color="#3569d4" />
}
