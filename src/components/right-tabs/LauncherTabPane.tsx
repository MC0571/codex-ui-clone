import { Bot, FileText, Globe, MessageSquarePlus, MoreHorizontal, Pin, PinOff, RefreshCw, Search } from 'lucide-react'
import { filePaths, launcherTools, type WorkspaceTab } from './types'
import type { RightTabsController } from './useRightTabsController'
import './right-tabs-overrides.css'

export type LauncherTab = Extract<WorkspaceTab, { kind: 'new' | 'picker' | 'side-chat' | 'subagent' | 'url' }>

export function LauncherTabPane({ tab, controller }: { tab: LauncherTab; controller: RightTabsController }) {
  switch (tab.kind) {
    case 'side-chat':
      return <SideChatPane tab={tab} onUpdate={controller.updateTab} />
    case 'subagent':
      return <SubagentPane tab={tab} onOpenChanges={controller.openProjectChanges} onOpenFile={controller.openFile} />
    case 'url':
      return <UrlPreviewPane tab={tab} onUpdate={controller.updateTab} onAction={controller.onAction} />
    case 'picker':
    case 'new':
      return <NewOrPickerPane tab={tab} controller={controller} />
  }
}

function SideChatPane({ tab, onUpdate }: { tab: Extract<LauncherTab, { kind: 'side-chat' }>; onUpdate: (tab: WorkspaceTab) => void }) {
  return (
    <section className="right-tabs-sidechat" aria-label="右侧旁注对话">
      <header className="right-tabs-sidechat__head">
        <MessageSquarePlus size={15} />
        <div>
          <strong>旁注对话</strong>
          <small>与主线程上下文隔离的轻量追问</small>
        </div>
      </header>
      <div className="right-tabs-sidechat__log">
        {tab.messages.map((msg, idx) => (
          <div key={idx} className={`right-tabs-sidechat__msg is-${msg.role}`}>
            <span>{msg.text}</span>
          </div>
        ))}
      </div>
      <form
        className="right-tabs-sidechat__form"
        onSubmit={(event) => {
          event.preventDefault()
          const q = tab.input.trim()
          if (!q) return
          onUpdate({
            ...tab,
            input: '',
            messages: [
              ...tab.messages,
              { role: 'user', text: q },
              { role: 'assistant', text: `针对「${q}」：当前右侧工作区已对齐 Codex 桌面版顶栏、分割比例与中性灰度边框；你可以直接在文件树切换源码或运行构建确认。` },
            ],
          })
        }}
      >
        <input
          value={tab.input}
          onChange={(event) => onUpdate({ ...tab, input: event.currentTarget.value })}
          placeholder="输入旁注问题，回车发送…"
          aria-label="旁注对话输入"
        />
        <button type="submit" disabled={!tab.input.trim()}>发送</button>
      </form>
    </section>
  )
}

function SubagentPane({
  tab,
  onOpenChanges,
  onOpenFile,
}: {
  tab: Extract<LauncherTab, { kind: 'subagent' }>
  onOpenChanges: () => void
  onOpenFile: (path: string) => void
}) {
  return (
    <section className="right-tabs-subagent" aria-label={`子智能体 ${tab.name}`}>
      <header className="right-tabs-subagent__head">
        <Bot size={16} />
        <div>
          <strong>{tab.name}</strong>
          <small>{tab.role} · 耗时 {tab.duration}</small>
        </div>
        <span className="right-tabs-subagent__status">已完成</span>
      </header>
      <div className="right-tabs-subagent__body">
        <h4>执行摘要</h4>
        <p>{tab.summary}</p>
        <h4>检查轨迹</h4>
        <ul>
          <li>[00:01] 扫描对应模块 TSX 与样式文件引用边界</li>
          <li>[00:08] 验证状态同步回调与无障碍焦点管理</li>
          <li>[00:{tab.duration.replace('s', '').padStart(2, '0')}] 产出最小可行改动并汇报给协调器</li>
        </ul>
        <div className="right-tabs-subagent__actions">
          <button type="button" onClick={() => onOpenChanges()}>查看相关更改</button>
          <button type="button" onClick={() => onOpenFile('docs/CHECKLIST.md')}>打开检查清单</button>
        </div>
      </div>
    </section>
  )
}

function UrlPreviewPane({
  tab,
  onUpdate,
  onAction,
}: {
  tab: Extract<LauncherTab, { kind: 'url' }>
  onUpdate: (tab: WorkspaceTab) => void
  onAction: (message: string) => void
}) {
  return (
    <section className="right-tabs-url" aria-label="本地网页预览">
      <div className="right-tabs-url__bar">
        <Globe size={14} />
        <input
          value={tab.url}
          onChange={(event) => onUpdate({ ...tab, url: event.currentTarget.value })}
          aria-label="预览地址"
        />
        <button type="button" aria-label="刷新预览" onClick={() => onAction(`已刷新预览：${tab.url}`)}>
          <RefreshCw size={13} />
        </button>
      </div>
      <div className="right-tabs-url__canvas">
        <div className="right-tabs-url__card">
          <small>LOCAL WORKSPACE PREVIEW</small>
          <h3>{tab.title}</h3>
          <p>正在渲染工作区本地静态预览壳（{tab.url}）。亮暗主题、响应式窄屏断点及文件变更可实时联动验证。</p>
          <div className="right-tabs-url__pills">
            <span>Viewport: Responsive</span>
            <span>Status: 200 OK</span>
            <span>Sandbox: Interactive</span>
          </div>
        </div>
      </div>
    </section>
  )
}

function NewOrPickerPane({ tab, controller }: { tab: Extract<LauncherTab, { kind: 'new' | 'picker' }>; controller: RightTabsController }) {
  const { queryRef, pinnedTools, setPinnedTools, updateTab, openLauncherTool, openFile, openRequest } = controller
  const isPicker = tab.kind === 'picker'
  const queryLabel = isPicker ? '筛选文件' : '搜索文件或输入 URL'
  const rawQuery = tab.query.trim()
  const query = rawQuery.toLowerCase()
  const files = filePaths.filter((path) => path.toLowerCase().includes(query))
  const looksLikeUrl = /^(https?:\/\/|localhost[:/])/i.test(rawQuery)

  return (
    <div className={isPicker ? 'right-tabs-picker' : 'right-tabs-launcher'}>
      <div className="right-tabs-launcher__inner">
        <label className="right-tabs-launcher__search">
          <Search size={17} strokeWidth={1.65} aria-hidden="true" />
          <input
            ref={queryRef}
            value={tab.query}
            onChange={(event) => updateTab({ ...tab, query: event.currentTarget.value })}
            onKeyDown={(event) => {
              if (event.nativeEvent.isComposing || event.key !== 'Enter') return
              if (!isPicker && looksLikeUrl) {
                event.preventDefault()
                const normalized = rawQuery.startsWith('http') ? rawQuery : `http://${rawQuery}`
                openRequest({ kind: 'url', url: normalized, title: rawQuery })
                return
              }
              if (files.length === 1) {
                event.preventDefault()
                openFile(files[0])
              }
            }}
            placeholder={queryLabel}
            aria-label={queryLabel}
          />
        </label>
        {!isPicker && (
          <>
            <div className="right-tabs-launcher__section-head">
              <h2>打开</h2>
              <details
                className="workspace-launcher-menu"
                onBlur={(event) => {
                  if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false
                }}
                onKeyDown={(event) => {
                  if (event.key !== 'Escape' || !event.currentTarget.open) return
                  event.preventDefault()
                  event.stopPropagation()
                  event.currentTarget.open = false
                  event.currentTarget.querySelector('summary')?.focus()
                }}
              >
                <summary aria-label="更多工具和快捷方式选项" title="快捷方式">
                  <MoreHorizontal size={16} aria-hidden="true" />
                  <span className="sr-only">快捷方式</span>
                </summary>
                <ul className="workspace-launcher-tool-list" aria-label="工作区工具">
                  {launcherTools.map(({ id, label, icon: Icon }) => {
                    const pinned = pinnedTools.includes(id)
                    return (
                      <li className="workspace-launcher-tool" key={id}>
                        <button
                          type="button"
                          className="workspace-artifact-button workspace-launcher-tool__open"
                          onClick={(event) => {
                            const details = event.currentTarget.closest('details')
                            if (details) details.open = false
                            openLauncherTool(id)
                          }}
                        >
                          <Icon size={15} aria-hidden="true" /> {label}
                        </button>
                        <button
                          type="button"
                          className="workspace-artifact-button workspace-launcher-tool__pin"
                          data-pinned={pinned}
                          aria-label={`${pinned ? '取消置顶' : '置顶'} ${label}`}
                          onClick={() => setPinnedTools((current) => (
                            current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
                          ))}
                        >
                          {pinned ? <PinOff size={15} aria-hidden="true" /> : <Pin size={15} aria-hidden="true" />}
                          {pinned ? '取消置顶' : '置顶'}
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </details>
            </div>
            <div className="right-tabs-launcher__actions">
              {launcherTools.filter((tool) => pinnedTools.includes(tool.id)).map(({ id, label, icon: Icon }) => (
                <button type="button" key={id} onClick={() => openLauncherTool(id)}>
                  <Icon size={20} strokeWidth={1.65} aria-hidden="true" />
                  <span>{label}</span>
                </button>
              ))}
              {!pinnedTools.length && <p className="right-tabs-empty">暂无置顶的快捷方式。</p>}
            </div>
          </>
        )}
        {(isPicker || query) && (
          <div className="right-tabs-launcher__results">
            {files.map((path) => (
              <button type="button" key={path} onClick={() => openFile(path)}><FileText size={15} aria-hidden="true" />{path}</button>
            ))}
            {!files.length && <p className="right-tabs-empty" role="status">没有匹配的文件。</p>}
          </div>
        )}
      </div>
    </div>
  )
}
