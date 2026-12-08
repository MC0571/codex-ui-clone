import { memo, useState, type CSSProperties, type FormEvent } from 'react'
import { ArrowUp, AudioLines, Mic, Plus, SlidersHorizontal } from 'lucide-react'
import { fileContents } from '../lib/workspace-files'
import { WorkspacePage, WorkspaceSlides } from './WorkspaceArtifacts'
import { WorkspaceChanges } from './WorkspaceDiff'
import { WorkspaceSplitHandle } from './WorkspaceSplitHandle'
import { WorkspaceTextSearch } from './WorkspaceTextSearch'
import { FileTabPane } from './right-tabs/FileTabPane'
import { LauncherTabPane } from './right-tabs/LauncherTabPane'
import { TerminalTabPane } from './right-tabs/TerminalTabPane'
import { tabElementId, type WorkspaceTab } from './right-tabs/types'
import type { RightTabsController } from './right-tabs/useRightTabsController'

export { useRightTabsController, type RightTabsController } from './right-tabs/useRightTabsController'
export { RightTabsHeader } from './right-tabs/RightTabsHeader'

function renderTabPanel(tab: WorkspaceTab, controller: RightTabsController) {
  switch (tab.kind) {
    case 'file':
      return <FileTabPane tab={tab} controller={controller} />
    case 'changes':
      return (
        <WorkspaceChanges
          path={tab.path}
          layout={tab.diffLayout}
          onLayoutChange={(diffLayout) => controller.updateTab({ ...tab, diffLayout })}
          onSelectPath={(path) => controller.updateTab({ ...tab, path })}
          onOpenFile={(path) => controller.openFile(path)}
          onAction={controller.onAction}
        />
      )
    case 'terminal':
      return <TerminalTabPane tab={tab} onUpdate={controller.updateTab} />
    case 'page':
      return (
        <WorkspacePage
          draft={tab.draft}
          onChange={(draft) => controller.updateTab({ ...tab, draft })}
          onCopy={(text) => void controller.copyText(text, '已复制页面 Markdown')}
        />
      )
    case 'slides':
      return (
        <WorkspaceSlides
          key={tab.id}
          deck={tab.deck}
          onChange={(deck) => controller.updateTab({ ...tab, deck })}
        />
      )
    case 'side-chat':
    case 'subagent':
    case 'url':
    case 'picker':
    case 'new':
      return <LauncherTabPane tab={tab} controller={controller} />
  }
}

function FloatingChatBar({
  onSend,
  onAction,
}: {
  onSend: (text: string) => void
  onAction: (message: string) => void
}) {
  const [collapsed, setCollapsed] = useState(false)
  const [text, setText] = useState('')
  const [recording, setRecording] = useState(false)

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const trimmed = text.trim()
    if (!trimmed) return
    setText('')
    onSend(trimmed)
  }

  return (
    <section className={`floating-chat-bar${collapsed ? ' is-collapsed' : ''}`} aria-label="全屏浮动聊天条">
      <button
        type="button"
        className="floating-chat-bar__head"
        aria-expanded={!collapsed}
        onClick={() => setCollapsed((current) => !current)}
      >
        <span className="floating-chat-bar__dash" aria-hidden="true">—</span>
        <span>聊天</span>
      </button>
      {!collapsed && (
        <form className="floating-chat-bar__composer" onSubmit={handleSubmit}>
          <button
            type="button"
            className="floating-chat-bar__icon"
            aria-label="添加上下文"
            onClick={() => onAction('已准备添加当前文件到聊天上下文')}
          >
            <Plus size={16} strokeWidth={1.7} aria-hidden="true" />
          </button>
          <input
            value={text}
            onChange={(event) => setText(event.currentTarget.value)}
            placeholder="随心输入"
            aria-label="全屏快捷聊天输入"
          />
          <button
            type="button"
            className="floating-chat-bar__icon"
            aria-label="模型与权限设置"
            onClick={() => onAction('当前模型 GPT-6.2 Sol Max · 完全访问')}
          >
            <SlidersHorizontal size={15} strokeWidth={1.6} aria-hidden="true" />
          </button>
          <button
            type="button"
            className={`floating-chat-bar__icon${recording ? ' is-recording' : ''}`}
            aria-label="语音输入"
            aria-pressed={recording}
            onClick={() => {
              const next = !recording
              setRecording(next)
              onAction(next ? '已开启语音听写演示' : '已停止语音听写')
            }}
          >
            <Mic size={15} strokeWidth={1.6} aria-hidden="true" />
          </button>
          <button
            type="submit"
            className="floating-chat-bar__send"
            aria-label={text.trim() ? '发送消息' : '语音模式'}
            onClick={(event) => {
              if (!text.trim()) {
                event.preventDefault()
                onAction('语音对话演示已就绪')
              }
            }}
          >
            {text.trim() ? <ArrowUp size={15} strokeWidth={2} aria-hidden="true" /> : <AudioLines size={15} strokeWidth={1.8} aria-hidden="true" />}
          </button>
        </form>
      )}
    </section>
  )
}

export const RightTabsSidebar = memo(function RightTabsSidebar({
  controller,
  onQuickSend,
}: {
  controller: RightTabsController
  onQuickSend?: (text: string) => void
}) {
  const {
    open,
    expanded,
    onToggleExpanded,
    activeId,
    activeTab,
    currentPath,
    searchOpen,
    setSearchOpen,
    minWidth,
    maxWidth,
    paneWidth,
    isSplit,
    sidebarRef,
    panelRef,
    openSearchMatch,
    clampWidth,
    setPreferredWidth,
  } = controller

  return (
    <>
      {isSplit && <WorkspaceSplitHandle width={paneWidth} min={minWidth} max={maxWidth} onResize={(width) => setPreferredWidth(clampWidth(width))} />}
      <aside
        id="file-workspace"
        ref={sidebarRef}
        className="right-tabs-sidebar"
        aria-label="文件工作区"
        hidden={!open}
        style={isSplit ? { '--file-workspace-width': `${paneWidth}px` } as CSSProperties : undefined}
        onKeyDown={(event) => {
          if (expanded && event.key === 'Escape' && !event.defaultPrevented && !event.nativeEvent.isComposing) {
            event.preventDefault()
            onToggleExpanded()
            panelRef.current?.focus()
          }
        }}
      >
        <div className="right-tab-panel" role="tabpanel" aria-labelledby={tabElementId(activeId)} ref={panelRef} tabIndex={-1}>
          {renderTabPanel(activeTab, controller)}
        </div>
        {expanded && (
          <FloatingChatBar
            onSend={(text) => {
              if (onQuickSend) onQuickSend(text)
              else controller.onAction(`已发送：${text}`)
            }}
            onAction={controller.onAction}
          />
        )}
      </aside>
      <WorkspaceTextSearch
        open={open && searchOpen}
        files={fileContents}
        currentPath={currentPath}
        onClose={() => setSearchOpen(false)}
        onSelect={openSearchMatch}
      />
    </>
  )
})

export default RightTabsSidebar
