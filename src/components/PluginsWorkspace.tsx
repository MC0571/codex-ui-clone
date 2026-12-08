import { useEffect, useRef, useState } from 'react'
import {
  BookOpen,
  ChevronDown,
  ChevronRight,
  CircleDot,
  Layers,
  MoreHorizontal,
  Plus,
  RotateCw,
  Search,
  Server,
  Settings,
  Sparkles,
  Store,
  Upload,
  X,
} from 'lucide-react'
import { pluginItems, type PluginItem } from '../lib/entries'
import type { AddKind, PluginTab, PluginWorkspace } from '../hooks/useDemoPlugins'
import { getPluginDetailMeta } from '../lib/plugin-detail-meta'
import { PluginBrandIcon } from './BrandIcons'
import { PluginAddDialog } from './plugins/PluginAddDialog'
import { PluginDetailView } from './plugins/PluginDetailView'
import './plugins-workspace.css'

export { useDemoPlugins, type AddKind, type CustomizationSection, type PluginTab, type PluginWorkspace } from '../hooks/useDemoPlugins'

export function PluginsSidebar({ workspace }: { workspace: PluginWorkspace }) {
  const [searchOpen, setSearchOpen] = useState(false)
  const [search, setSearch] = useState('')
  const searchInput = useRef<HTMLInputElement>(null)
  const searchButton = useRef<HTMLButtonElement>(null)
  const query = search.trim().toLocaleLowerCase()
  const visible = workspace.installedItems.filter((item) => item.name.toLocaleLowerCase().includes(query))

  useEffect(() => {
    if (searchOpen) searchInput.current?.focus()
  }, [searchOpen])

  function closeSearch() {
    setSearchOpen(false)
    setSearch('')
    searchButton.current?.focus()
  }

  function openPlugin(item: PluginItem) {
    workspace.setSection('plugins')
    workspace.setSelected(item)
  }

  const isPluginsCatalogActive = workspace.section === 'plugins' && !workspace.selected
  const isSkillsActive = workspace.section === 'skills'

  return (
    <aside className="entry-sidebar plugins-sidebar" aria-label="插件导航">
      <div className="entry-sidebar__inner">
        <header className="plugins-sidebar__header">
          <h2>自定义</h2>
          <button
            type="button"
            className="entry-icon-button"
            aria-label="搜索已安装的插件"
            title="搜索已安装的插件"
            aria-expanded={searchOpen}
            aria-controls="installed-plugins-search"
            ref={searchButton}
            onClick={() => searchOpen ? closeSearch() : setSearchOpen(true)}
          >
            <Search size={17} aria-hidden="true" />
          </button>
        </header>
        <div id="installed-plugins-search" className="plugins-sidebar__search" hidden={!searchOpen}>
          <Search size={15} aria-hidden="true" />
          <input
            type="search"
            aria-label="筛选已安装插件"
            placeholder="搜索已安装的插件"
            value={search}
            ref={searchInput}
            onChange={(event) => setSearch(event.currentTarget.value)}
            onKeyDown={(event) => {
              if (event.key !== 'Escape' || event.nativeEvent.isComposing) return
              event.preventDefault()
              closeSearch()
            }}
          />
        </div>
        <div className="entry-sidebar__scroll">
          <nav aria-label="自定义分区">
            <button
              type="button"
              className={`entry-nav-row${isPluginsCatalogActive ? ' is-active' : ''}`}
              aria-current={isPluginsCatalogActive ? 'page' : undefined}
              onClick={() => {
                workspace.setSection('plugins')
                workspace.setSelected(null)
              }}
            >
              <span className="entry-nav-row__icon"><Sparkles size={16} aria-hidden="true" /></span>
              <span className="entry-nav-row__label">插件</span>
            </button>
            <button
              type="button"
              className={`entry-nav-row${isSkillsActive ? ' is-active' : ''}`}
              aria-current={isSkillsActive ? 'page' : undefined}
              onClick={() => {
                workspace.setSection('skills')
                workspace.setSelected(null)
              }}
            >
              <span className="entry-nav-row__icon"><BookOpen size={16} aria-hidden="true" /></span>
              <span className="entry-nav-row__label">技能</span>
            </button>
          </nav>
          <div className="sidebar-section-label sidebar-section-label--entry">已安装</div>
          {visible.map((item) => {
            const selectedRow = workspace.section === 'plugins' && workspace.selected?.id === item.id
            return (
              <button
                type="button"
                className={`installed-plugin-row${selectedRow ? ' is-active' : ''}`}
                aria-current={selectedRow ? 'page' : undefined}
                key={item.id}
                onClick={() => openPlugin(item)}
              >
                <PluginBrandIcon name={item.name} size={20} className="installed-plugin-row__icon" />
                <span>{item.name}</span>
              </button>
            )
          })}
          {!visible.length && <p className="plugins-sidebar__empty" role="status">{query ? '没有匹配的插件。' : '暂无已安装插件。'}</p>}
        </div>
      </div>
    </aside>
  )
}

export function PluginsPage({ workspace, onAction, onRecordSkill, onOpenSettings, onTry }: {
  workspace: PluginWorkspace
  onAction?: (message: string) => void
  onRecordSkill?: () => void
  onOpenSettings?: () => void
  onTry?: (prompt: string) => void
}) {
  const groups = [
    { id: 'hot', title: '热门' },
    { id: 'new', title: '新品推荐' },
    { id: 'small', title: '小型企业' },
  ] as const
  const query = workspace.query.trim().toLocaleLowerCase()
  const items = (workspace.tab === '个人' ? workspace.personalItems : pluginItems)
    .filter((item) => `${item.name} ${item.description}`.toLocaleLowerCase().includes(query))
  const tabs: PluginTab[] = ['公开', '个人']
  const addButton = useRef<HTMLButtonElement>(null)
  const [cardMenuId, setCardMenuId] = useState<string | null>(null)
  const [detailMenuOpen, setDetailMenuOpen] = useState(false)

  useEffect(() => {
    setDetailMenuOpen(false)
  }, [workspace.selected?.id])

  useEffect(() => {
    if (!cardMenuId && !detailMenuOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setCardMenuId(null)
        setDetailMenuOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [cardMenuId, detailMenuOpen])

  function openAddForm(kind: AddKind) {
    workspace.setAddMenu(false)
    addButton.current?.focus()
    workspace.setAddKind(kind)
  }

  function handleTryPlugin(plugin: PluginItem, prompt?: string) {
    const meta = getPluginDetailMeta(plugin)
    const text = prompt ?? meta.prompts[0]
    if (onTry) {
      onTry(text)
    } else {
      onAction?.(`已准备好「${plugin.name}」的试用提示词`)
    }
  }

  function handleOpenSettings() {
    setCardMenuId(null)
    setDetailMenuOpen(false)
    onOpenSettings?.()
  }

  function renderCards(entries: PluginItem[]) {
    return (
      <div className="plugin-grid">
        {entries.map((item) => {
          const isInstalled = workspace.installed.includes(item.id)
          const menuOpen = cardMenuId === item.id
          return (
            <div className={`plugin-card${menuOpen ? ' has-open-menu' : ''}`} key={item.id}>
              <button type="button" className="plugin-card__open" onClick={() => workspace.setSelected(item)}>
                <span className="plugin-card__logo" aria-hidden="true">
                  <PluginBrandIcon name={item.name} size={32} />
                </span>
                <span className="plugin-card__copy">
                  <strong>{item.name}</strong>
                  <small>{item.description}</small>
                </span>
              </button>
              {isInstalled ? (
                <div className="plugin-card__menu-wrap">
                  <button
                    type="button"
                    className="plugin-card__action is-installed"
                    aria-label={`${item.name} 更多操作`}
                    aria-expanded={menuOpen}
                    onClick={() => setCardMenuId(menuOpen ? null : item.id)}
                  >
                    <MoreHorizontal size={18} aria-hidden="true" />
                  </button>
                  {menuOpen && (
                    <>
                      <button type="button" className="header-menu-scrim" aria-label="关闭操作菜单" onClick={() => setCardMenuId(null)} />
                      <div className="plugin-card__popover popover-card" role="menu">
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setCardMenuId(null)
                            workspace.setSelected(item)
                          }}
                        >
                          打开详情
                        </button>
                        <button type="button" role="menuitem" onClick={handleOpenSettings}>
                          插件设置
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          className="is-danger"
                          onClick={() => {
                            setCardMenuId(null)
                            workspace.setInstall(item.id, false)
                            onAction?.(`已卸载 ${item.name}`)
                          }}
                        >
                          卸载插件
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  className="plugin-card__action"
                  aria-label={`安装 ${item.name}`}
                  onClick={() => {
                    workspace.setInstall(item.id, true)
                    onAction?.(`已添加 ${item.name}`)
                  }}
                >
                  <Plus size={18} aria-hidden="true" />
                </button>
              )}
            </div>
          )
        })}
      </div>
    )
  }

  const selected = workspace.selected
  if (selected) {
    return (
      <PluginDetailView
        selected={selected}
        workspace={workspace}
        detailMenuOpen={detailMenuOpen}
        onToggleDetailMenu={() => setDetailMenuOpen((open) => !open)}
        onCloseDetailMenu={() => setDetailMenuOpen(false)}
        onOpenSettings={handleOpenSettings}
        onTryPlugin={handleTryPlugin}
        onAction={onAction}
      />
    )
  }

  return (
    <main className="main-panel plugins-page">
      <div className="plugins-inner">
        <header className="plugins-header">
          <div>
            <h1>插件</h1>
            <p>连接插件，让 Codex 在你的各类工具中协同工作</p>
          </div>
          <div className="plugins-header__actions">
            <label className="plugins-search">
              <Search size={15} aria-hidden="true" />
              <input
                value={workspace.query}
                onChange={(event) => workspace.setQuery(event.target.value)}
                placeholder="搜索插件"
                aria-label="搜索插件"
              />
              {workspace.query && (
                <button
                  type="button"
                  className="plugins-search__clear"
                  aria-label="清空搜索"
                  onClick={() => workspace.setQuery('')}
                >
                  <X size={13} aria-hidden="true" />
                </button>
              )}
            </label>
            <button
              type="button"
              className={`entry-icon-button plugins-action-circle${workspace.refreshing ? ' is-spinning' : ''}`}
              aria-label="刷新"
              title="刷新插件目录"
              disabled={workspace.refreshing}
              onClick={() => {
                workspace.refresh()
                onAction?.('正在刷新插件目录')
              }}
            >
              <RotateCw size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="entry-icon-button plugins-action-circle"
              aria-label="设置"
              title="插件设置"
              onClick={handleOpenSettings}
            >
              <Settings size={16} aria-hidden="true" />
            </button>
            <div
              className="plugins-add-wrap"
              onKeyDown={(event) => {
                if (event.key !== 'Escape' || !workspace.addMenu) return
                event.preventDefault()
                workspace.setAddMenu(false)
                addButton.current?.focus()
              }}
            >
              <button
                type="button"
                ref={addButton}
                className="create-button"
                aria-expanded={workspace.addMenu}
                aria-controls="plugins-add-menu"
                onClick={() => workspace.setAddMenu(!workspace.addMenu)}
              >
                添加
                <ChevronDown size={14} aria-hidden="true" />
              </button>
              {workspace.addMenu && (
                <>
                  <button type="button" className="header-menu-scrim" aria-label="关闭添加菜单" onClick={() => workspace.setAddMenu(false)} />
                  <div id="plugins-add-menu" className="plugins-add-menu popover-card" role="menu">
                    <button type="button" role="menuitem" onClick={() => openAddForm('create')}>
                      <Layers size={16} aria-hidden="true" />
                      <span>创建插件</span>
                    </button>
                    <button type="button" role="menuitem" onClick={() => openAddForm('market')}>
                      <Store size={16} aria-hidden="true" />
                      <span>添加插件市场</span>
                    </button>
                    <button type="button" role="menuitem" onClick={() => openAddForm('upload')}>
                      <Upload size={16} aria-hidden="true" />
                      <span>上传插件压缩包</span>
                    </button>
                    <button type="button" role="menuitem" onClick={() => openAddForm('mcp')}>
                      <Server size={16} aria-hidden="true" />
                      <span>添加自定义 MCP 服务器</span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        workspace.setAddMenu(false)
                        onRecordSkill?.()
                      }}
                    >
                      <CircleDot size={16} aria-hidden="true" />
                      <span>录制技能</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>
        <div className="plugins-tabs" role="tablist" aria-label="插件范围">
          {tabs.map((item, index) => {
            const current = workspace.tab === item
            return (
              <button
                type="button"
                role="tab"
                id={`plugins-tab-${index}`}
                aria-selected={current}
                aria-controls="plugins-tabpanel"
                tabIndex={current ? 0 : -1}
                className={`library-tab${current ? ' is-active' : ''}`}
                key={item}
                onClick={() => workspace.setTab(item)}
                onKeyDown={(event) => {
                  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
                  event.preventDefault()
                  const next = event.key === 'Home' ? 0 : event.key === 'End' ? 1 : 1 - index
                  workspace.setTab(tabs[next])
                  document.getElementById(`plugins-tab-${next}`)?.focus()
                }}
              >
                {item}
              </button>
            )
          })}
        </div>
        <div id="plugins-tabpanel" role="tabpanel" aria-labelledby={`plugins-tab-${tabs.indexOf(workspace.tab)}`}>
          {!items.length && (
            <p className="plugins-personal-note" role="status">
              {query ? '没有匹配的插件。' : '暂无由你创建的插件。'}
            </p>
          )}
          {workspace.tab === '个人' && items.length > 0 && (
            <section className="plugin-section">
              <h2>由你创建</h2>
              {renderCards(items)}
            </section>
          )}
          {workspace.tab === '公开' && groups.map((group) => {
            const entries = items.filter((item) => item.category === group.id)
            if (!entries.length) return null
            return (
              <section className="plugin-section" key={group.id}>
                <h2>
                  <span>{group.title}</span>
                  <ChevronRight size={15} aria-hidden="true" />
                </h2>
                {renderCards(entries)}
              </section>
            )
          })}
          {!query && workspace.tab === '公开' && (
            <section className="plugin-section plugin-categories">
              <h2>
                更多分类
                {workspace.activeCategory && (
                  <button type="button" className="plugin-cat-clear" onClick={() => workspace.setActiveCategory(null)}>
                    清除：{workspace.activeCategory} ×
                  </button>
                )}
                <ChevronDown size={16} aria-hidden="true" />
              </h2>
              <div className="plugin-category-list">
                {['Real Estate', '效率', '沟通', '创意', '开发者工具', '医疗健康', '金融', '旅行', '娱乐', '教育', '销售', '业务与运营', '数据与分析', '科学研究', '安全', '其他'].map((category) => (
                  <button
                    type="button"
                    key={category}
                    className={workspace.activeCategory === category ? 'is-active' : undefined}
                    onClick={() => {
                      const next = workspace.activeCategory === category ? null : category
                      workspace.setActiveCategory(next)
                      onAction?.(next ? `已按「${next}」浏览推荐插件` : '已显示全部分类')
                    }}
                  >
                    {category}
                  </button>
                ))}
              </div>
              {workspace.activeCategory && (
                <p className="plugin-cat-note">正在查看「{workspace.activeCategory}」分类下的精选插件 · 可点击上方卡片直接安装或启用。</p>
              )}
            </section>
          )}
        </div>
      </div>
      <PluginAddDialog
        kind={workspace.addKind}
        onClose={() => workspace.setAddKind(null)}
        onCreate={workspace.createPersonalPlugin}
        onAddMarket={workspace.addMarketplace}
        onAction={onAction}
      />
    </main>
  )
}
