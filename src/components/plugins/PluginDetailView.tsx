import {
  ArrowRight,
  ChevronRight,
  CircleDot,
  Globe,
  MoreHorizontal,
  Plus,
  Settings,
} from 'lucide-react'
import type { PluginWorkspace } from '../../hooks/useDemoPlugins'
import type { PluginItem } from '../../lib/entries'
import { getPluginDetailMeta } from '../../lib/plugin-detail-meta'
import { getPluginAccentColor, PluginBrandIcon } from '../BrandIcons'

export function PluginDetailView({
  selected,
  workspace,
  detailMenuOpen,
  onToggleDetailMenu,
  onCloseDetailMenu,
  onOpenSettings,
  onTryPlugin,
  onAction,
}: {
  selected: PluginItem
  workspace: PluginWorkspace
  detailMenuOpen: boolean
  onToggleDetailMenu: () => void
  onCloseDetailMenu: () => void
  onOpenSettings: () => void
  onTryPlugin: (plugin: PluginItem, prompt?: string) => void
  onAction?: (message: string) => void
}) {
  const isInstalled = workspace.installed.includes(selected.id)
  const meta = getPluginDetailMeta(selected)
  const brandAccent = getPluginAccentColor(selected.name)

  return (
    <main className="main-panel plugins-page">
      <div className="plugins-detail-topbar">
        <nav className="plugins-detail-breadcrumb" aria-label="插件路径">
          <button type="button" className="plugins-detail-breadcrumb__link" onClick={() => workspace.setSelected(null)}>
            插件
          </button>
          <ChevronRight size={14} aria-hidden="true" />
          <span className="plugins-detail-breadcrumb__current">{selected.name}</span>
        </nav>
      </div>

      <article className="plugins-detail-container" aria-labelledby="plugin-detail-title">
        <header className="plugins-detail-hero">
          <div className="plugins-detail-hero__left">
            <div className="plugins-detail-hero__icon">
              <PluginBrandIcon name={selected.name} size={56} />
            </div>
            <div className="plugins-detail-hero__copy">
              <h1 id="plugin-detail-title">{selected.name}</h1>
              <p>由 {meta.developer} 发布 · {selected.description}</p>
            </div>
          </div>
          <div className="plugins-detail-actions">
            <div className="plugins-detail-more-wrap">
              <button
                type="button"
                className="entry-icon-button plugins-detail-more-btn"
                aria-label="更多操作"
                aria-expanded={detailMenuOpen}
                onClick={onToggleDetailMenu}
              >
                <MoreHorizontal size={17} aria-hidden="true" />
              </button>
              {detailMenuOpen && (
                <>
                  <button type="button" className="header-menu-scrim" aria-label="关闭操作菜单" onClick={onCloseDetailMenu} />
                  <div className="plugins-detail-menu popover-card" role="menu">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        onCloseDetailMenu()
                        onAction?.('已复制插件链接')
                      }}
                    >
                      复制链接
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      className={isInstalled ? 'is-danger' : undefined}
                      onClick={() => {
                        onCloseDetailMenu()
                        workspace.setInstall(selected.id, !isInstalled)
                        onAction?.(isInstalled ? `已卸载 ${selected.name}` : `已安装 ${selected.name}`)
                      }}
                    >
                      {isInstalled ? '卸载' : '安装'}
                    </button>
                  </div>
                </>
              )}
            </div>
            <button type="button" className="plugins-detail-settings-pill" onClick={onOpenSettings}>
              <Settings size={15} aria-hidden="true" />
              <span>设置</span>
            </button>
            {isInstalled ? (
              <button type="button" className="plugins-detail-primary-pill" onClick={() => onTryPlugin(selected)}>
                <CircleDot size={15} aria-hidden="true" />
                <span>立即试用</span>
              </button>
            ) : (
              <button
                type="button"
                className="plugins-detail-primary-pill"
                onClick={() => {
                  workspace.setInstall(selected.id, true)
                  onAction?.(`已安装 ${selected.name}`)
                }}
              >
                <Plus size={15} aria-hidden="true" />
                <span>安装</span>
              </button>
            )}
          </div>
        </header>

        <section className="plugins-detail-banner" aria-label="示例提示词">
          <div className="plugins-detail-prompts">
            {meta.prompts.map((prompt, index) => (
              <div className="plugins-detail-prompt-card" key={index}>
                <p className="plugins-detail-prompt-text">
                  <span className="plugins-detail-prompt-inline">
                    <PluginBrandIcon name={selected.name} size={15} />
                    <strong style={{ color: brandAccent }}>{selected.name}</strong>
                  </span>{' '}
                  {prompt}
                </p>
                <button
                  type="button"
                  className="plugins-detail-prompt-go"
                  aria-label={`试用示例 ${index + 1}`}
                  onClick={() => onTryPlugin(selected, prompt)}
                >
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </section>

        <p className="plugins-detail-summary">{meta.summary}</p>

        <section className="plugins-detail-section" aria-labelledby="plugin-apps-heading">
          <h2 id="plugin-apps-heading">
            应用 <span className="plugins-detail-count">1</span>
          </h2>
          <div className="plugins-detail-app-row">
            <span className="plugins-detail-app-icon">
              <PluginBrandIcon name={selected.name} size={40} />
            </span>
            <div className="plugins-detail-app-copy">
              <strong>{selected.name}</strong>
              <small>{meta.appDesc}</small>
            </div>
          </div>
        </section>

        <section className="plugins-detail-section" aria-labelledby="plugin-info-heading">
          <h2 id="plugin-info-heading">信息</h2>
          <dl className="plugins-detail-info-grid">
            <dt>功能</dt>
            <dd>{meta.capabilities}</dd>
            <dt>开发者</dt>
            <dd>{meta.developer}</dd>
            <dt>类别</dt>
            <dd>{meta.category}</dd>
            <dt>版本</dt>
            <dd>{meta.version}</dd>
            <dt>网站</dt>
            <dd>
              <button type="button" className="plugins-detail-globe-btn" aria-label={`打开 ${selected.name} 网站`} onClick={() => onAction?.(`已打开 ${selected.name} 官方网站`)}>
                <Globe size={15} aria-hidden="true" />
              </button>
            </dd>
            <dt>隐私政策</dt>
            <dd>
              <button type="button" className="plugins-detail-globe-btn" aria-label={`查看 ${selected.name} 隐私政策`} onClick={() => onAction?.(`已打开 ${selected.name} 隐私政策`)}>
                <Globe size={15} aria-hidden="true" />
              </button>
            </dd>
            <dt>服务条款</dt>
            <dd>
              <button type="button" className="plugins-detail-globe-btn" aria-label={`查看 ${selected.name} 服务条款`} onClick={() => onAction?.(`已打开 ${selected.name} 服务条款`)}>
                <Globe size={15} aria-hidden="true" />
              </button>
            </dd>
            <dt>授权方式</dt>
            <dd>{meta.authMethod}</dd>
          </dl>
        </section>

        <p className="plugins-detail-disclaimer">
          连接到 {selected.name} 后，ChatGPT 可能会与此应用分享相关聊天和记忆，以便为你的请求提供上下文。{selected.name} 对这些数据的使用受其条款和隐私政策约束。如果你已启用记忆，来自该应用的数据可能会用于主动提供相关信息或建议。
        </p>
      </article>
    </main>
  )
}
