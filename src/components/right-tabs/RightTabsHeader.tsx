import type { CSSProperties } from 'react'
import { Bot, ChevronRight, FileText, MessageCircle, Minimize2, PanelRight, Plus, X } from 'lucide-react'
import { launcherTools, tabElementId, tabLabel } from './types'
import type { RightTabsController } from './useRightTabsController'
import './right-tabs-overrides.css'

export function RightTabsHeader({ controller, expanded }: { controller: RightTabsController; expanded: boolean }) {
  const {
    tabs,
    activeId,
    selectTab,
    handleTabKey,
    closeTab,
    openNewTab,
    onToggleExpanded,
    onClose,
    isSplit,
    paneWidth,
  } = controller

  return (
    <div
      className="right-tabs-top"
      style={!expanded && isSplit ? ({ '--file-workspace-width': `${paneWidth}px`, flex: `0 0 ${paneWidth}px`, width: `${paneWidth}px` } as CSSProperties) : undefined}
    >
      {expanded && (
        <div className="right-tabs-breadcrumbs">
          <button type="button" className="right-tabs-breadcrumb" onClick={onToggleExpanded}>
            <MessageCircle size={15} strokeWidth={1.65} aria-hidden="true" />
            <span>聊天</span>
          </button>
          <ChevronRight size={14} className="right-tabs-breadcrumb__sep" aria-hidden="true" />
        </div>
      )}
      <div className="right-tabs-list" role="tablist" aria-label="文件工作区标签">
        {tabs.map((tab, index) => {
          const rawTitle = tabLabel(tab)
          const title = tab.kind === 'terminal' ? rawTitle.replace(/^>_\s*/, '') : rawTitle
          const selected = tab.id === activeId
          const Icon = tab.kind === 'subagent'
            ? Bot
            : launcherTools.find((tool) => tool.id === tab.kind)?.icon ?? FileText
          return (
            <div className="right-tab-slot" key={tab.id} role="presentation">
              <button
                type="button"
                className="right-tab"
                id={tabElementId(tab.id)}
                role="tab"
                aria-selected={selected}
                tabIndex={selected ? 0 : -1}
                title={tab.kind === 'file' ? tab.path : title}
                onClick={() => selectTab(tab.id)}
                onKeyDown={(event) => handleTabKey(event, index)}
              ><Icon size={15} aria-hidden="true" /><span>{title}</span></button>
              <button type="button" className="right-tab__close" aria-label={`关闭「${title}」标签页`} tabIndex={-1} onClick={() => closeTab(tab.id)}>
                <X size={14} aria-hidden="true" />
              </button>
            </div>
          )
        })}
        <button type="button" className="right-tab-add" aria-label="新标签页" title="新标签页" onClick={openNewTab}><Plus size={15} strokeWidth={1.55} aria-hidden="true" /></button>
      </div>
      <div className="right-tabs-actions">
        <button
          type="button"
          className={`right-top-icon right-tabs-expand${expanded ? ' is-expanded' : ''}`}
          aria-label={expanded ? '恢复分屏视图' : '进入完整视图'}
          title={expanded ? '恢复分屏视图' : '进入完整视图'}
          onClick={onToggleExpanded}
        >{expanded ? <><Minimize2 size={14} strokeWidth={1.65} aria-hidden="true" /><span>退出全屏视图</span></> : <RefinedExpandIcon />}</button>
        {!expanded && (
          <button type="button" className="right-top-icon right-top-icon--panel" aria-label="隐藏标签页" title="隐藏标签页" onClick={onClose}><PanelRight size={15} strokeWidth={1.55} aria-hidden="true" /></button>
        )}
      </div>
    </div>
  )
}

function RefinedExpandIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M9.5 3.25H12.75V6.5" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6.5 12.75H3.25V9.5" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
