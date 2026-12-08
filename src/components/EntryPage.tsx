import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import {
  Bell,
  Check,
  ChevronDown,
  Download,
  FileSpreadsheet,
  FileText,
  Folder,
  FolderInput,
  Globe2,
  Image,
  Layers,
  LayoutGrid,
  List,
  MessageSquarePlus,
  MoreHorizontal,
  Pencil,
  Presentation,
  Search,
  Share2,
  Sparkles,
  Star,
  Trash2,
  Upload,
  Users,
  Workflow,
  X,
} from 'lucide-react'
import { driveDocs, libraryTabs, type LibraryDoc } from '../lib/entries'
import {
  blankPage,
  blankSlides,
  getLibraryDraft,
  libraryTypeLabels,
  type DemoLibrary,
  type LibraryDraft,
  type LibraryEntry,
  type LibraryItem,
} from '../lib/library-workspace'
import { LibraryDocument } from './LibraryDocument'
import { LibraryTemplateDialog } from './LibraryTemplates'
import { Modal } from './Modal'
import { LibrarySpacePage } from './library/LibrarySpacePage'
import { GoogleDriveLogo, LibraryFileIcon, LibraryGridThumb, LibraryMiniThumb } from './library/LibraryThumbnails'
import './entry-overrides.css'

interface EntryPageProps {
  entry: LibraryEntry
  workspace: DemoLibrary
  onAskChat?: (prompt: string) => void
  onAction?: (message: string) => void
}

export function EntryPage(props: EntryPageProps) {
  return (
    <main className="main-panel entry-main">
      <LibraryPage key={props.entry} {...props} />
    </main>
  )
}

function LibraryPage({ entry, workspace, onAskChat, onAction }: EntryPageProps) {
  const sites = entry === 'sites'
  const {
    docs,
    setDocs,
    trashedDocs,
    spaces,
    openedSpaceId,
    setOpenedSpaceId,
    openSpace,
    openDoc,
    createSpace,
    renameSpace,
    collection,
    selectCollection,
    opened,
    setOpened,
    trashDoc,
    trashMany,
    restoreDoc,
    purgeDoc,
    emptyTrash,
    toggleFavorite,
    createEntryDoc,
    notifications,
    markAllNotificationsRead,
    markNotificationRead,
  } = workspace

  const [siteInspector, setSiteInspector] = useState<{ mode: 'analytics' | 'settings' | 'share'; doc: LibraryItem } | null>(null)
  const uploadInputRef = useRef<HTMLInputElement>(null)
  const openedDoc = opened?.entry === entry ? docs.find((doc) => doc.id === opened.id) : undefined
  const openedSpace = openedSpaceId ? spaces.find((s) => s.id === openedSpaceId) : undefined

  const defaultTabLabel = sites ? '站点' : collection === '全部' ? '推荐' : '全部'
  const [activeTab, setActiveTab] = useState<string>(defaultTabLabel)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list')
  const [driveSection, setDriveSection] = useState<'recent' | 'mine' | 'shared'>('recent')
  const [search, setSearch] = useState('')
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [createMenu, setCreateMenu] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [rowMenu, setRowMenu] = useState<string | null>(null)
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
      setRowMenu(null)
      setTrashOpen(false)
      setSelectedIds([])
    }
    const onCreate = () => {
      setOpened(null)
      setOpenedSpaceId(null)
      setTrashOpen(false)
      setCreateMenu(true)
    }
    const onNotify = () => {
      setOpened(null)
      setTrashOpen(false)
      setNotificationsOpen(true)
    }
    const onTrash = () => {
      setOpened(null)
      setOpenedSpaceId(null)
      setTrashOpen(true)
    }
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
  }, [setOpened, setOpenedSpaceId])

  useEffect(() => {
    setActiveTab(sites ? '站点' : collection === '全部' ? '推荐' : '全部')
  }, [collection, sites])

  const computedTabs = collection === '你的条目' || collection === '与你共享'
    ? (['全部', ...libraryTabs.slice(1)] as const)
    : libraryTabs

  const kindByTab: Record<string, string | null> = {
    推荐: null,
    全部: null,
    页面: 'page',
    幻灯片: 'slide',
    电子表格: 'sheet',
    图像: 'image',
    站点: 'site',
  }
  const kind = kindByTab[activeTab] ?? null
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
    .filter((doc) => `${doc.title} ${doc.meta} ${doc.spaceName ?? ''}`.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()))
  const heading = collection
  const unreadNotifCount = notifications.filter((n) => n.unread).length

  function toggleSelected(id: string) {
    setSelectedIds((current) => (current.includes(id) ? current.filter((x) => x !== id) : [...current, id]))
  }

  function handleFileUpload(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.currentTarget.files ?? [])
    if (!files.length) return
    files.forEach((file) => {
      const lower = file.name.toLowerCase()
      const nextKind: LibraryDoc['kind'] = lower.match(/\.(png|jpg|jpeg|webp|gif|svg)$/)
        ? 'image'
        : lower.match(/\.(csv|xlsx)$/)
          ? 'sheet'
          : lower.match(/\.(pdf|docx)$/)
            ? 'doc'
            : 'page'
      createEntryDoc(entry, file.name, nextKind, `# ${file.name}\n\n上传大小：${Math.max(1, Math.round(file.size / 1024))} KB`)
    })
    onAction?.(`已导入 ${files.length} 个文件到资料库`)
    event.currentTarget.value = ''
  }

  function openDocument(doc: LibraryItem) {
    setRowMenu(null)
    openDoc(entry, doc.id)
  }

  function createDocument(title: string, draft: LibraryDraft) {
    setCreateMenu(false)
    setTemplateOpen(false)
    setSearch('')
    setTrashOpen(false)
    if (draft.kind in libraryTypeLabels) {
      setActiveTab(libraryTypeLabels[draft.kind as keyof typeof libraryTypeLabels])
    }
    workspace.create(entry, title, draft)
  }

  function openTemplates() {
    setCreateMenu(false)
    createRef.current?.focus({ preventScroll: true })
    setTemplateOpen(true)
  }

  function downloadItem(doc: LibraryItem) {
    const url = URL.createObjectURL(new Blob([`${doc.title}\n\n${doc.excerpt ?? doc.meta}`], { type: 'text/plain;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `${doc.title.replace(/\.[^.]+$/, '')}.txt`
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    onAction?.(`已下载：${doc.title}`)
  }

  function runRowCommand(command: string, doc: LibraryItem) {
    setRowMenu(null)
    if (command === '分享' || command === '复制链接') {
      navigator.clipboard?.writeText(`${window.location.origin}/#doc=${doc.id}`).catch(() => {})
      onAction?.(`已复制「${doc.title}」的共享链接`)
      return
    }
    if (command === '重命名') {
      setRenameTarget(doc)
      setRenameValue(doc.title)
      return
    }
    if (command === '下载') {
      downloadItem(doc)
      return
    }
    if (command === '添加到收藏夹' || command === '移出收藏夹') {
      toggleFavorite(doc.id)
      onAction?.(doc.favorite ? `已移出收藏夹：${doc.title}` : `已添加到收藏夹：${doc.title}`)
      return
    }
    if (command === '移至文件夹') {
      const targetSpace = spaces[0]
      setDocs((current) =>
        current.map((item) =>
          item.id === doc.id && targetSpace
            ? { ...item, spaceId: targetSpace.id, spaceName: targetSpace.title }
            : item,
        ),
      )
      onAction?.(`已移至「${targetSpace?.title ?? '示例资料空间'}」`)
      return
    }
    if (command === '删除') {
      trashDoc(doc.id)
      setSelectedIds((cur) => cur.filter((id) => id !== doc.id))
      onAction?.(`已移至回收站：${doc.title}`)
      return
    }
    if (command === '在浏览器中打开' || command === '打开' || command === '编辑') {
      openDocument(doc)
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
    onAction?.(`${command}：${doc.title}`)
  }

  function saveRename() {
    if (!renameTarget || !renameValue.trim()) return
    setDocs((current) =>
      current.map((item) => (item.id === renameTarget.id ? { ...item, title: renameValue.trim() } : item)),
    )
    onAction?.(`已重命名为：${renameValue.trim()}`)
    setRenameTarget(null)
  }

  if (openedSpace) {
    const linkedDocs = docs.filter((d) => d.spaceId === openedSpace.id)
    return (
      <LibrarySpacePage
        space={openedSpace}
        linkedDocs={linkedDocs}
        onBack={() => setOpenedSpaceId(null)}
        onRenameSpace={(title) => renameSpace(openedSpace.id, title)}
        onCreatePageInSpace={(title) => createEntryDoc(entry, title, 'page', undefined, openedSpace.id)}
        onOpenDoc={(docId) => openDoc(entry, docId)}
        onContinueInChat={onAskChat}
        onAction={onAction}
      />
    )
  }

  if (openedDoc) {
    const draft = getLibraryDraft(openedDoc)
    return (
      <LibraryDocument
        doc={openedDoc}
        draft={draft}
        onBack={() => {
          setOpened(null)
          setTrashOpen(false)
          window.requestAnimationFrame(() => {
            const target = document.getElementById(`library-preview-${openedDoc.id}`) ?? searchRef.current
            target?.focus({ preventScroll: true })
          })
        }}
        onEdit={(title, nextDraft) =>
          setDocs((current) =>
            current.map((item) => (item.id === openedDoc.id ? { ...item, title, draft: nextDraft } : item)),
          )
        }
        onRename={() => {
          setRenameTarget(openedDoc)
          setRenameValue(openedDoc.title)
        }}
        onToggleFavorite={() => toggleFavorite(openedDoc.id)}
        onDelete={() => {
          trashDoc(openedDoc.id)
          onAction?.(`已移至回收站：${openedDoc.title}`)
        }}
        onOpenSpace={(spaceId) => openSpace(spaceId)}
        onContinueInChat={onAskChat}
        onAction={onAction}
      />
    )
  }

  if (trashOpen || collection === '回收站') {
    return (
      <div className="library-page">
        <header className="library-header">
          <h1>回收站</h1>
          <div className="library-header__actions">
            <div className="library-view-toggle">
              <button type="button" className="library-view-button" aria-label="网格视图" onClick={() => selectCollection('全部')}>
                <LayoutGrid size={16} />
              </button>
              <button type="button" className="library-view-button is-active" aria-label="列表视图">
                <List size={16} />
              </button>
            </div>
          </div>
        </header>

        <div className="lib-trash-banner">
          <span>恢复最近删除的项目。这些项目将在 30 天后被永久删除。</span>
          <button
            type="button"
            className="lib-trash-empty-btn"
            disabled={trashedDocs.length === 0}
            onClick={() => {
              emptyTrash()
              onAction?.('已清空回收站')
            }}
          >
            清空回收站
          </button>
        </div>

        {trashedDocs.length === 0 ? (
          <div className="library-empty">回收站中没有内容。</div>
        ) : (
          <div className="lib-table-wrap">
            <div className="lib-table-head lib-table-head--trash">
              <span>名称</span>
              <span>大小</span>
              <span>删除日期</span>
              <span aria-hidden="true" />
            </div>
            <div className="library-list">
              {trashedDocs.map((doc) => (
                <div className="library-row lib-trash-row" key={doc.id}>
                  <div className="lib-trash-row__name">
                    <div className="library-row__icon"><LibraryMiniThumb doc={doc} /></div>
                    <strong className="library-row__title">{doc.title}</strong>
                  </div>
                  <span className="lib-trash-row__cell">{doc.sizeLabel ?? '-'}</span>
                  <span className="lib-trash-row__cell">{doc.deletedAt ?? '刚刚'}</span>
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
          </div>
        )}
      </div>
    )
  }

  if (collection === 'Google Drive') {
    const driveRows = driveDocs.filter((item) => item.section === driveSection && item.title.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()))
    return (
      <div className="library-page">
        <header className="library-header">
          <h1>Google Drive</h1>
          <div className="library-header__actions">
            <label className="library-search">
              <Search size={16} strokeWidth={1.7} />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="搜索" aria-label="搜索 Google Drive" />
            </label>
          </div>
        </header>

        <div className="library-tabs" aria-label="Google Drive 分组">
          {([
            ['recent', '最近'],
            ['mine', '我的云端硬盘'],
            ['shared', '与我共享'],
          ] as const).map(([key, label]) => (
            <button
              type="button"
              key={key}
              className={`library-tab${driveSection === key ? ' is-active' : ''}`}
              onClick={() => setDriveSection(key)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="lib-table-wrap">
          <div className="lib-table-head lib-table-head--drive">
            <span>名称</span>
            <span>最近活动时间</span>
          </div>
          <div className="library-list">
            {driveRows.map((item) => (
              <button
                type="button"
                key={item.id}
                className="library-row lib-drive-row"
                onClick={() => createEntryDoc(entry, item.title, item.kind)}
              >
                <span className="lib-drive-row__name">
                  <span className="lib-drive-row__icon">
                    <GoogleDriveLogo size={18} />
                  </span>
                  <span className="library-row__title">{item.title}</span>
                </span>
                <span className="lib-drive-row__time">{item.activityMeta}</span>
              </button>
            ))}
          </div>
        </div>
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
            <input
              ref={searchRef}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={sites && activeTab === '站点' ? '搜索站点' : '搜索'}
              aria-label="搜索"
            />
          </label>
          <div className="library-create-wrap">
            <button
              type="button"
              className="create-button"
              ref={createRef}
              aria-expanded={createMenu}
              onClick={() => setCreateMenu((value) => !value)}
            >
              创建<ChevronDown size={14} strokeWidth={1.8} />
            </button>
            {createMenu && (
              <>
                <button type="button" className="header-menu-scrim" aria-label="关闭创建菜单" onClick={() => setCreateMenu(false)} />
                <div className="library-create-menu popover-card" role="menu">
                  <button type="button" role="menuitem" className="library-create-menu__row" onClick={openTemplates}>
                    <LayoutGrid size={18} aria-hidden="true" />从模板开始
                  </button>
                  <div className="library-create-menu__divider" role="separator" />
                  <button type="button" role="menuitem" className="library-create-menu__row" onClick={() => createDocument(blankPage.title, blankPage.draft)}>
                    <FileText size={18} aria-hidden="true" />页面
                  </button>
                  <button type="button" role="menuitem" className="library-create-menu__row" onClick={() => createDocument(blankSlides.title, blankSlides.draft)}>
                    <Presentation size={18} aria-hidden="true" />幻灯片
                  </button>
                  <button type="button" role="menuitem" disabled className="library-create-menu__row is-disabled">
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
                      createEntryDoc('sites', '新建演示站点', 'site', '包含页首导航、产品卡片与响应式页脚占位。')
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
                      createEntryDoc(entry, '架构拓扑参考图', 'image', '提示词：Northstar architecture topology chart')
                    }}
                  >
                    <Image size={18} aria-hidden="true" />图像
                  </button>
                  <div className="library-create-menu__divider" role="separator" />
                  <button
                    type="button"
                    role="menuitem"
                    className="library-create-menu__row"
                    onClick={() => {
                      setCreateMenu(false)
                      createEntryDoc(entry, '新建文件夹', 'page', '## 新建文件夹\n\n用于归档与整理相关文档与页面。')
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
                      const created = createSpace('新研发资料空间')
                      onAction?.(`已创建资料空间：${created.title}`)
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
                      createEntryDoc(entry, 'Prism 导入演示稿', 'page', '## Prism 导入\n\n已导入结构化大纲与交互规格摘要。')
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
                      createEntryDoc(entry, '插件连接数据源', 'page', '## 连接插件数据源\n\n已绑定 GitHub 与 Google Drive 只读同步源。')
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
        {computedTabs.map((tab) => (
          <button
            type="button"
            key={tab}
            className={`library-tab${activeTab === tab ? ' is-active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
        <div className="library-view-toggle">
          <button
            type="button"
            className={`library-view-button${viewMode === 'grid' ? ' is-active' : ''}`}
            aria-label="网格视图"
            onClick={() => setViewMode('grid')}
          >
            <LayoutGrid size={16} />
          </button>
          <button
            type="button"
            className={`library-view-button${viewMode === 'list' ? ' is-active' : ''}`}
            aria-label="列表视图"
            onClick={() => setViewMode('list')}
          >
            <List size={16} />
          </button>
        </div>
      </div>

      {!visibleDocs.length ? (
        collection === '与你共享' ? (
          <div className="lib-empty-centered" role="status">
            <div className="lib-empty-centered__icon" aria-hidden="true">
              <Users size={22} strokeWidth={1.6} />
            </div>
            <strong>暂时没有与你共享的内容</strong>
            <p>与你共享的文件和页面将显示在这里</p>
          </div>
        ) : (
          <div className="library-empty" role="status">
            {search ? `没有与“${search}”匹配的结果。` : '暂无内容'}
          </div>
        )
      ) : (
        <div className={`library-list${viewMode === 'grid' ? ' is-grid' : ''}${selectedIds.length > 0 ? ' has-selection' : ''}`}>
          {visibleDocs.map((doc) => {
            const isSite = doc.kind === 'site'
            const isSelected = selectedIds.includes(doc.id)
            const rowCommands = [
              { id: '分享', label: '分享', icon: Share2 },
              { id: '重命名', label: '重命名', icon: Pencil },
              { id: '下载', label: '下载', icon: Download },
              { id: 'sep-1', label: '', icon: Share2, divider: true },
              { id: doc.favorite ? '移出收藏夹' : '添加到收藏夹', label: doc.favorite ? '移出收藏夹' : '添加到收藏夹', icon: Star },
              { id: '移至文件夹', label: '移至文件夹', icon: FolderInput },
              { id: 'sep-2', label: '', icon: Trash2, divider: true },
              { id: '删除', label: '删除', icon: Trash2, danger: true },
            ]
            return (
              <div
                className={`library-row${rowMenu === doc.id ? ' is-menu-open' : ''}${isSelected ? ' is-selected' : ''}`}
                key={doc.id}
                onClick={() => openDocument(doc)}
              >
                {viewMode === 'grid' ? (
                  <button
                    type="button"
                    className="library-grid-open"
                    id={`library-preview-${doc.id}`}
                    onClick={(event) => {
                      event.stopPropagation()
                      openDocument(doc)
                    }}
                  >
                    <div className="library-grid-preview">
                      <LibraryGridThumb doc={doc} />
                    </div>
                    <span className="library-grid-title">{doc.title.trim() || '未命名资料'}</span>
                  </button>
                ) : (
                  <>
                    <span className="library-row__gutter">
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={isSelected}
                        aria-label={`选择 ${doc.title}`}
                        className={`library-row__checkbox${isSelected ? ' is-checked' : ''}`}
                        onClick={(event) => {
                          event.stopPropagation()
                          toggleSelected(doc.id)
                        }}
                      >
                        {isSelected && <Check size={11} strokeWidth={2.6} aria-hidden="true" />}
                      </button>
                    </span>
                    <div className="library-row__icon">
                      <LibraryMiniThumb doc={doc} />
                    </div>
                    <button
                      type="button"
                      className="library-row__content library-row__open"
                      id={`library-preview-${doc.id}`}
                      onClick={(event) => {
                        event.stopPropagation()
                        openDocument(doc)
                      }}
                    >
                      <span className="library-row__title">{doc.title.trim() || '未命名资料'}</span>
                      <span className="library-row__meta">
                        {isSite
                          ? `站点 · ${doc.meta}`
                          : doc.spaceName
                            ? `${doc.spaceName} · ${doc.meta}`
                            : doc.meta}
                      </span>
                    </button>
                    <div className="library-row__owner">
                      <span className="library-avatar">M</span>
                      <span>{doc.owner}</span>
                    </div>
                  </>
                )}

                <div className="library-row__more-wrap">
                  <button
                    type="button"
                    className="library-row__more"
                    aria-label="更多"
                    onClick={(event) => {
                      event.stopPropagation()
                      setRowMenu(rowMenu === doc.id ? null : doc.id)
                    }}
                  >
                    <MoreHorizontal size={17} />
                  </button>
                  {rowMenu === doc.id && (
                    <div className="library-row-menu popover-card" role="menu" onClick={(event) => event.stopPropagation()}>
                      {rowCommands.map((cmd) =>
                        cmd.divider ? (
                          <div className="library-row-menu__divider" role="separator" key={cmd.id} />
                        ) : (
                          <button
                            type="button"
                            role="menuitem"
                            key={cmd.id}
                            className={`library-row-menu__row${cmd.danger ? ' is-danger' : ''}`}
                            onClick={() => runRowCommand(cmd.id, doc)}
                          >
                            <cmd.icon size={15} strokeWidth={1.7} aria-hidden="true" />
                            <span>{cmd.label}</span>
                          </button>
                        ),
                      )}
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {selectedIds.length > 0 && (
        <div className="lib-batch-bar popover-card" role="region" aria-label="批量操作栏">
          <span className="lib-batch-bar__count">已选择 {selectedIds.length} 个</span>
          <button
            type="button"
            className="lib-batch-bar__btn"
            onClick={() => {
              const titles = docs.filter((d) => selectedIds.includes(d.id)).map((d) => d.title)
              setSelectedIds([])
              onAskChat?.(`结合以下资料进行分析与总结：${titles.join('、')}`)
            }}
          >
            <MessageSquarePlus size={14} aria-hidden="true" />
            <span>开始聊天</span>
          </button>
          <button
            type="button"
            className="lib-batch-bar__btn"
            onClick={() => {
              docs.filter((d) => selectedIds.includes(d.id)).forEach(downloadItem)
              setSelectedIds([])
            }}
          >
            <Download size={14} aria-hidden="true" />
            <span>下载</span>
          </button>
          <button
            type="button"
            className="lib-batch-bar__btn is-danger"
            onClick={() => {
              trashMany(selectedIds)
              onAction?.(`已将 ${selectedIds.length} 个项目移至回收站`)
              setSelectedIds([])
            }}
          >
            <Trash2 size={14} aria-hidden="true" />
            <span>删除</span>
          </button>
          <button
            type="button"
            className="entry-icon-button"
            aria-label="取消选择"
            onClick={() => setSelectedIds([])}
          >
            <X size={14} aria-hidden="true" />
          </button>
        </div>
      )}

      <Modal open={Boolean(renameTarget)} onClose={() => setRenameTarget(null)} className="edit-field-modal">
        <div className="edit-field-dialog">
          <h2>重命名</h2>
          <input
            autoFocus
            value={renameValue}
            onChange={(event) => setRenameValue(event.target.value)}
            aria-label="名称"
          />
          <div className="document-preview__actions">
            <button type="button" className="settings-secondary-button" onClick={() => setRenameTarget(null)}>取消</button>
            <button type="button" className="primary-button" disabled={!renameValue.trim()} onClick={saveRename}>重命名</button>
          </div>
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
              <div className="changes-list">
                <div className="changes-row"><span>近 7 日访问量（本地模拟）</span><strong>1,248 PV</strong></div>
                <div className="changes-row"><span>平均停留时长</span><strong>03m 42s</strong></div>
              </div>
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
                打开站点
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
              if (n.docId) openDoc(entry, n.docId)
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
