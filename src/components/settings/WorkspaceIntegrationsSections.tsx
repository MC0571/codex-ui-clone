import { useRef, useState } from 'react'
import { ChevronDown, ChevronRight, Info, RotateCcw, Search } from 'lucide-react'
import { useSafeTimeout } from '../../hooks/useSafeTimeout'
import type { Thread } from '../../lib/data'
import type { DemoUsage } from '../../lib/demo-account'
import type { PluginItem } from '../../lib/entries'
import type { Preferences } from '../../lib/preferences'
import { CodexSegmented, CodexSwitch } from '../CodexControls'
import { Modal } from '../Modal'
import { PluginBrandIcon } from './AppDetailView'
import {
  ActionRow,
  SelectRow,
  SettingsSection,
  SwitchRow,
  ValueRow,
  type PreferenceChangeHandler,
} from './SettingsPrimitives'
import './settings-overrides.css'

export { ShortcutsSettingsSection } from './ShortcutsSettingsSection'

export const INTEGRATION_SECTIONS = [
  'passwords',
  'computer',
  'history',
  'snapshots',
  'browser',
  'cloud-computer',
  'coding',
  'hooks',
  'connections',
  'codex-cloud',
] as const

const pluginAppItems: PluginItem[] = [
  { id: 'gmail', name: 'Gmail', description: 'Read and manage Gmail', category: 'hot', color: '#ea4335', letter: 'M', installed: true },
  { id: 'gdrive', name: 'Google Drive', description: 'Drive, Docs, Sheets or Slides', category: 'hot', color: '#4285f4', letter: 'G' },
  { id: 'gcal', name: 'Google Calendar', description: 'Manage Google Calendar events', category: 'hot', color: '#4285f4', letter: '31' },
  { id: 'github', name: 'GitHub', description: 'Triage PRs, issues, CI, and publish flows', category: 'hot', color: '#18181b', letter: 'GH' },
  { id: 'app-mail', name: '邮件', description: '整理邮件和消息', category: 'more', color: '#007aff', letter: '邮' },
  { id: 'app-calendar', name: '日历', description: '查看日程和提醒', category: 'more', color: '#ea4335', letter: '历' },
  { id: 'slack', name: 'Slack', description: 'Search channels, threads, and send updates', category: 'hot', color: '#4a154b', letter: 'S' },
  { id: 'notion', name: 'Notion', description: 'Read and update Notion pages and databases', category: 'hot', color: '#191919', letter: 'N' },
  { id: 'linear', name: 'Linear', description: 'Create and triage Linear issues and cycles', category: 'hot', color: '#5e6ad2', letter: 'L' },
  { id: 'figma', name: 'Figma', description: 'Inspect frames, tokens, and design specs', category: 'hot', color: '#1e1e1e', letter: 'F' },
  { id: 'dropbox', name: 'Dropbox', description: 'Find, create, and share workspace files', category: 'small', color: '#0061ff', letter: 'D' },
  { id: 'jira', name: 'Jira', description: 'Track sprint tickets and release status', category: 'small', color: '#0052cc', letter: 'J' },
  { id: 'stripe', name: 'Stripe', description: 'Inspect payments, invoices, and subscriptions', category: 'small', color: '#635bff', letter: 'S' },
]

const pluginMcpItems: PluginItem[] = [
  { id: 'mcp-computer-use', name: 'computer-use', description: 'Native macOS desktop UI & accessibility bridge · 18 tools', category: 'more', color: '#18181b', letter: 'CU' },
  { id: 'mcp-notebook', name: 'local-docs-mcp', description: 'Local Markdown and knowledge-graph indexing · 12 tools', category: 'more', color: '#0c7c4e', letter: 'LD' },
  { id: 'mcp-codex-apps', name: 'codex_apps', description: 'Connected workspace app connectors · 9 tools', category: 'more', color: '#3b82f6', letter: 'CA' },
  { id: 'mcp-context7', name: 'context7', description: 'Fetch up-to-date framework and library docs · 4 tools', category: 'more', color: '#0c7c4e', letter: 'C7' },
]

const pluginSkillItems: PluginItem[] = [
  { id: 'skill-notes', name: '资料阅读笔记', description: '读取资料并整理重点 · 个人', category: 'more', color: '#4c6180', letter: '技' },
  { id: 'skill-style-guard', name: 'style-guard', description: 'Style Guard: Clean UI and code rules · 个人', category: 'more', color: '#111114', letter: 'S' },
  { id: 'skill-frontend', name: 'frontend-design', description: 'Build distinctive, production-grade UI · 个人', category: 'more', color: '#6d55ea', letter: 'F' },
  { id: 'skill-macos', name: 'swiftui-app-builder', description: 'Build, debug, and instrument macOS apps · 个人', category: 'more', color: '#262629', letter: 'S' },
  { id: 'skill-review', name: 'code-review-checklist', description: 'Structured diff audit for regressions and bugs · 个人', category: 'more', color: '#0f6cbd', letter: 'C' },
  { id: 'skill-playwright', name: 'playwright-verify', description: 'Run headless browser verification and screenshots · 个人', category: 'more', color: '#2ead33', letter: 'P' },
  { id: 'skill-sql', name: 'sqlite-inspector', description: 'Inspect schemas and verify migration queries · 个人', category: 'more', color: '#0066da', letter: 'Q' },
  { id: 'skill-perf', name: 'bundle-perf-audit', description: 'Profile chunk sizes and render bottlenecks · 个人', category: 'more', color: '#ea4335', letter: 'B' },
  { id: 'skill-a11y', name: 'accessibility-audit', description: 'Check keyboard nav, ARIA roles, and contrast · 个人', category: 'more', color: '#0c7c4e', letter: 'A' },
  { id: 'skill-release', name: 'release-notes-gen', description: 'Summarize merged commits into changelog notes · 个人', category: 'more', color: '#5e6ad2', letter: 'R' },
  { id: 'skill-api', name: 'openapi-client-sync', description: 'Regenerate typed API clients from specs · 个人', category: 'more', color: '#23b457', letter: 'O' },
  { id: 'skill-i18n', name: 'zh-cn-copy-polish', description: 'Refine Chinese UI labels and error messages · 个人', category: 'more', color: '#f59e0b', letter: '中' },
  { id: 'skill-git', name: 'git-worktree-flow', description: 'Manage isolated worktrees for parallel tasks · 个人', category: 'more', color: '#f97316', letter: 'G' },
  { id: 'skill-figma', name: 'figma-token-sync', description: 'Extract spacing, colors, and typography tokens · 个人', category: 'more', color: '#1e1e1e', letter: 'F' },
  { id: 'skill-docs', name: 'architecture-wiki', description: 'Generate concise module architecture overviews · 个人', category: 'more', color: '#18a0fb', letter: 'D' },
  { id: 'skill-test', name: 'node-test-runner', description: 'Author focused unit tests using node:test · 个人', category: 'more', color: '#2ca01c', letter: 'T' },
  { id: 'skill-css', name: 'css-layer-cascade', description: 'Organize theme variables and layer overrides · 个人', category: 'more', color: '#264de4', letter: 'C' },
  { id: 'skill-ts', name: 'strict-ts-refactor', description: 'Eliminate unused symbols and tighten types · 个人', category: 'more', color: '#3178c6', letter: 'TS' },
  { id: 'skill-security', name: 'secrets-scanner', description: 'Check diffs for leaked keys and unsafe patterns · 个人', category: 'more', color: '#c53b32', letter: 'S' },
  { id: 'skill-docker', name: 'container-debug', description: 'Diagnose build cache and multi-stage images · 个人', category: 'more', color: '#2496ed', letter: 'D' },
  { id: 'skill-svg', name: 'brand-svg-craft', description: 'Author crisp scalable vector icons · 个人', category: 'more', color: '#ec4899', letter: 'V' },
  { id: 'skill-chart', name: 'telemetry-charts', description: 'Build responsive SVG charts without bloat · 个人', category: 'more', color: '#14b8a6', letter: 'M' },
  { id: 'skill-diff', name: 'patch-minimizer', description: 'Keep diffs minimal and localized to scope · 个人', category: 'more', color: '#64748b', letter: 'P' },
  { id: 'skill-voice', name: 'dictation-cleanup', description: 'Clean punctuation and technical terms in transcripts · 个人', category: 'more', color: '#8b5cf6', letter: 'V' },
  { id: 'skill-mail', name: 'inbox-triage', description: 'Summarize unread threads and draft replies · 个人', category: 'more', color: '#ea4335', letter: 'M' },
  { id: 'skill-cal', name: 'schedule-planner', description: 'Find free slots and summarize daily agenda · 个人', category: 'more', color: '#4285f4', letter: 'C' },
  { id: 'skill-pdf', name: 'pdf-table-extract', description: 'Extract structured tables from local PDFs · 个人', category: 'more', color: '#dc2626', letter: 'P' },
  { id: 'skill-notegraph', name: 'notegraph-sync', description: 'Query local notebooks and generate briefs · 个人', category: 'more', color: '#0c7c4e', letter: 'N' },
  { id: 'skill-agent', name: 'swarm-handoff', description: 'Coordinate parallel agent slices and reviews · 个人', category: 'more', color: '#18181b', letter: 'S' },
]

const pluginMarketItems: PluginItem[] = [
  { id: 'market-acme-core', name: 'acme-core', description: '1 个插件 · ~/.codex/marketplaces/acme-core', category: 'more', color: '#111114', letter: 'A' },
  { id: 'market-notegraph', name: 'notegraph-local', description: '1 个插件 · ~/.codex/marketplaces/notegraph-local', category: 'more', color: '#0c7c4e', letter: 'N' },
  { id: 'market-demo-skills', name: 'demo-skills', description: '1 个插件 · ~/.codex/marketplaces/demo-skills', category: 'more', color: '#5e6ad2', letter: 'D' },
  { id: 'market-pageprobe', name: 'pageprobe-kit', description: '1 个插件 · ~/.codex/marketplaces/pageprobe-kit', category: 'more', color: '#ea4335', letter: 'P' },
]

/**
 * Renders plugin directory filtering, creation menu, and enablement toggles.
 */
export function PluginSettings({
  installed,
  onBrowseCustomization,
  onSelectApp,
  onAction,
}: {
  installed: PluginItem[]
  onBrowseCustomization?: () => void
  onSelectApp?: (app: PluginItem) => void
  onAction?: (message: string) => void
}) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('插件')
  const [enabled, setEnabled] = useState<Record<string, boolean>>(() => Object.fromEntries(installed.map((item) => [item.id, true])))
  const categorySets: Record<string, PluginItem[]> = {
    插件: installed,
    应用: pluginAppItems,
    MCP: pluginMcpItems,
    技能: pluginSkillItems,
    市场: pluginMarketItems,
  }
  const visible = (categorySets[category] ?? []).filter((item) => `${item.name} ${item.description}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()))
  return (
    <>
      <div className="settings-header-actions settings-plugin-header-actions">
        {onBrowseCustomization && (
          <button type="button" className="settings-pill-button settings-pill-button--outline" onClick={onBrowseCustomization}>
            浏览目录
          </button>
        )}
        <details
          className="settings-plugin-add"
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
          <summary className="settings-pill-button settings-pill-button--primary">
            <span>添加</span>
            <ChevronDown size={14} strokeWidth={1.8} aria-hidden="true" />
          </summary>
          <div className="settings-plugin-add__menu" role="menu">
            {['创建插件', '添加插件市场', '上传插件压缩包', '添加自定义 MCP 服务器', '录制技能'].map((item) => (
              <button
                type="button"
                role="menuitem"
                key={item}
                onClick={(event) => {
                  event.currentTarget.closest('details')?.removeAttribute('open')
                  onAction?.(item)
                }}
              >
                {item}
              </button>
            ))}
          </div>
        </details>
      </div>
      <div className="settings-plugin-toolbar">
        <div className="settings-plugin-categories" role="group" aria-label="插件分类">
          {Object.entries(categorySets).map(([label, items]) => (
            <button
              type="button"
              key={label}
              className={`settings-chip${category === label ? ' is-active' : ''}`}
              aria-pressed={category === label}
              onClick={() => setCategory(label)}
            >
              <span>{label}</span>
              <small>{items.length}</small>
            </button>
          ))}
        </div>
        <label className="settings-plugin-search">
          <Search size={14} aria-hidden="true" />
          <input type="search" aria-label="搜索插件" placeholder="搜索插件" value={query} onChange={(event) => setQuery(event.currentTarget.value)} />
        </label>
      </div>
      <div className="settings-plugin-list">
        {visible.map((item) => {
          const isOn = enabled[item.id] !== false
          return (
            <div className="plugin-row" key={item.id}>
              <button
                type="button"
                className="plugin-row__trigger"
                aria-label={`查看 ${item.name} 详情`}
                onClick={() => onSelectApp?.(item)}
              >
                <PluginBrandIcon id={item.id} name={item.name} color={item.color} letter={item.letter} size={32} />
                <div className="plugin-copy"><strong>{item.name}</strong><p>{item.description}</p></div>
              </button>
              <CodexSwitch
                checked={isOn}
                ariaLabel={`切换 ${item.name} 启用状态`}
                className={isOn ? 'is-on' : undefined}
                onChange={(next) => {
                  setEnabled((current) => ({ ...current, [item.id]: next }))
                  onAction?.(`${item.name} 已${next ? '启用' : '停用'}`)
                }}
              />
              <button
                type="button"
                className="plugin-row__chevron-btn"
                aria-label={`打开 ${item.name}`}
                onClick={() => onSelectApp?.(item)}
              >
                <ChevronRight size={15} strokeWidth={1.7} className="plugin-row__chevron" aria-hidden="true" />
              </button>
            </div>
          )
        })}
      </div>
      {!visible.length && <p className="settings-empty-text" role="status">没有找到匹配的插件。</p>}
    </>
  )
}

/**
 * Renders agent runtime configuration, approval defaults, and workspace tool diagnostics.
 */
export function ConfigSettings({
  preferences,
  onPreferenceChange,
  onAction,
}: {
  preferences: Preferences
  onPreferenceChange: PreferenceChangeHandler
  onAction?: (message: string) => void
}) {
  const [mode, setMode] = useState<'Codex' | '工作'>('Codex')
  const [result, setResult] = useState('')
  const [busyTools, setBusyTools] = useState(false)
  const timeouts = useSafeTimeout()
  return (
    <>
      <div className="settings-header-actions">
        <CodexSegmented
          ariaLabel="配置模式"
          value={mode}
          onChange={setMode}
          options={[
            { value: 'Codex', label: 'Codex' },
            { value: '工作', label: '工作' },
          ]}
        />
      </div>
      <aside className="settings-config-notice" role="note" aria-label="配置提示">
        <Info size={18} strokeWidth={1.8} className="settings-config-notice__icon" aria-hidden="true" />
        <div className="settings-config-notice__body">
          {mode === 'Codex' ? (
            <code>
              [features].multi_agent is deprecated. It still controls the V1 fallback. [agents].enabled = false
              {'\n'}disables subagent tools even when the model selects a subagent version, unless
              {'\n'}[features].multi_agent_v2 is enabled.
            </code>
          ) : (
            <code>
              Workspace override ~/.codex/config.toml is active for this repository.
              {'\n'}Project-level approval_policy and sandbox_mode take precedence over user defaults.
              {'\n'}Use &quot;配置文件 &gt; 打开&quot; below to inspect effective rules.
            </code>
          )}
        </div>
      </aside>
      <SettingsSection title="智能体配置" className="settings-config-compact">
        <SelectRow
          label="配置范围"
          value={preferences.configScope}
          options={[{ id: '用户配置', label: '用户配置' }, { id: '项目配置', label: '项目配置' }]}
          onChange={(value) => onPreferenceChange('configScope', value)}
        />
        <ActionRow
          label="配置文件"
          description="查看当前所选配置对应的 config.toml 文件"
          actionLabel="打开"
          onAction={() => setResult('已打开 config.toml（本地演示）')}
        />
      </SettingsSection>
      <SettingsSection title="智能体默认设置">
        <SelectRow label="批准策略" description="选择 ChatGPT 何时请求批准" value={preferences.approvalPolicy} options={[{ id: '按请求', label: '按请求' }, { id: '除非允许', label: '除非允许' }, { id: '完全自动', label: '完全自动' }]} onChange={(value) => onPreferenceChange('approvalPolicy', value)} />
        <SelectRow label="沙盒设置" description="选择 ChatGPT 运行命令时的权限范围" value={preferences.sandboxMode} options={[{ id: '完整访问权限', label: '完整访问权限' }, { id: '仅工作区', label: '仅工作区' }]} onChange={(value) => onPreferenceChange('sandboxMode', value)} />
        <SelectRow label="网页搜索" description="选择 ChatGPT 访问网络的方式" value={preferences.webSearchMode} options={[{ id: '自动', label: '实时' }, { id: '始终', label: '始终' }, { id: '关闭', label: '关闭' }]} onChange={(value) => onPreferenceChange('webSearchMode', value)} />
        <SelectRow
          label="输出详细程度"
          description="选择 ChatGPT 回复包含细节的详细程度"
          triggerClassName="settings-select-detail"
          value={preferences.outputDetail}
          options={[{ id: '标准', label: '模型默认' }, { id: '简洁', label: '简洁' }, { id: '详细', label: '详细' }]}
          onChange={(value) => onPreferenceChange('outputDetail', value)}
        />
        <SelectRow label="推理摘要" description="选择 ChatGPT 总结其推理的方式" value={preferences.reasoningSummary} options={[{ id: '自动', label: '自动' }, { id: '简洁', label: '简洁' }, { id: '详细', label: '详细' }]} onChange={(value) => onPreferenceChange('reasoningSummary', value)} />
      </SettingsSection>
      <SettingsSection title="工作空间工具">
        <SwitchRow label="启用工具" description="允许 ChatGPT 安装并提供随附的 Node.js 和 Python 工具" checked={preferences.workspaceTools} onChange={(value) => onPreferenceChange('workspaceTools', value)} />
        <ActionRow
          label="检查工具"
          description="检查当前捆绑包并记录诊断日志"
          buttonClassName="settings-secondary-button settings-btn-diagnose"
          actionLabel="诊断"
          onAction={() => { setResult('诊断完成：演示工具状态正常'); onAction?.('工具诊断完成') }}
        />
        <ActionRow
          label="重新安装工具"
          description="下载新的软件包并安装，然后重新加载工具"
          buttonClassName="settings-secondary-button settings-btn-reinstall"
          disabled={busyTools}
          actionLabel={busyTools ? '正在重新安装…' : '重新安装'}
          onAction={() => {
            setBusyTools(true)
            timeouts.set(() => {
              setBusyTools(false)
              setResult('工具已重新安装（演示）')
            }, 500)
          }}
        />
        <div className="settings-note">当前版本： {mode === 'Codex' ? '26.1205.10035' : '工作区演示配置'}</div>
      </SettingsSection>
      {result && <p className="settings-inline-status" role="status">{result}</p>}
    </>
  )
}

/**
 * Renders custom prompt instructions and response style preferences.
 */
export function PersonalizationSettings({
  preferences,
  onPreferenceChange,
  onAction,
}: {
  preferences: Preferences
  onPreferenceChange: PreferenceChangeHandler
  onAction?: (message: string) => void
}) {
  return (
    <>
      <SettingsSection title="自定义指令与偏好">
        <label className="settings-field"><span>你的工作习惯与回复要求</span><textarea rows={4} value={preferences.customInstructions} onChange={(event) => onPreferenceChange('customInstructions', event.currentTarget.value)} placeholder="例如：回答时先给结论，代码注释用中文，改完后自动运行构建测试。" /></label>
        <button type="button" className="settings-secondary-button" onClick={() => { onPreferenceChange('customInstructions', ''); onAction?.('已清空并保存个性化设置') }}>清空指令</button>
      </SettingsSection>
      <SettingsSection title="回答风格">
        <SelectRow label="默认风格" description="决定本地演示生成的回答篇幅与风格" value={preferences.responseStyle} options={[{ id: 'balanced', label: '平衡' }, { id: 'concise', label: '简洁' }, { id: 'detailed', label: '详细' }]} onChange={(value) => { onPreferenceChange('responseStyle', value as Preferences['responseStyle']); onAction?.('已保存回答风格偏好') }} />
        <SwitchRow label="任务完成五彩纸屑反馈" description="长时间构建或测试通过时展示轻微视觉庆祝" checked={preferences.confetti} onChange={(v) => onPreferenceChange('confetti', v)} />
      </SettingsSection>
    </>
  )
}

/**
 * Renders mini floating window and companion dock settings.
 */
export function MiniSettings({
  preferences,
  onPreferenceChange,
  onAction,
}: {
  preferences: Preferences
  onPreferenceChange: PreferenceChangeHandler
  onAction?: (message: string) => void
}) {
  return (
    <SettingsSection title="迷你界面与桌面伙伴">
      <SwitchRow label="启用迷你悬浮窗入口" description="随时通过快捷键在屏幕一角唤出 Codex 提问条" checked={preferences.miniEnabled} onChange={(v) => { onPreferenceChange('miniEnabled', v); onAction?.(v ? '已启用迷你悬浮入口（已持久化）' : '已关闭迷你悬浮入口') }} />
      <SelectRow label="默认停靠位置" description="呼出迷你伴侣窗口时的屏幕对齐角落" value={preferences.miniCorner} options={[{ id: 'bottom-right', label: '右下角' }, { id: 'top-right', label: '右上角' }, { id: 'center', label: '屏幕居中' }]} onChange={(v) => onPreferenceChange('miniCorner', v as Preferences['miniCorner'])} />
      <div className="settings-note">设置已实时保存到当前浏览器偏好存储中。</div>
    </SettingsSection>
  )
}

/**
 * Renders chat archive and editor configuration import actions.
 */
export function ImportSettings({ onAction }: { onAction?: (message: string) => void }) {
  const [result, setResult] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)
  return (
    <SettingsSection title="从其他应用导入">
      <input
        ref={fileRef}
        type="file"
        accept=".json,.md,.txt,.zip"
        hidden
        onChange={(event) => {
          const file = event.currentTarget.files?.[0]
          if (file) {
            setResult(`已读取演示文件：${file.name}（${Math.max(1, Math.round(file.size / 1024))} KB），结构校验通过。`)
            onAction?.(`已选择导入文件：${file.name}`)
          }
          event.currentTarget.value = ''
        }}
      />
      <ActionRow label="导入聊天记录" description="支持 ChatGPT / Claude JSON 导出归档，仅本地校验文件。" actionLabel="选择文件" onAction={() => fileRef.current?.click()} />
      <ActionRow label="从 Cursor / VS Code 导入配置" description="同步工作区常用指令与键位映射规则。" actionLabel="扫描导入" onAction={() => { setResult('已扫描并合并 4 条编辑器工作区习惯。'); onAction?.('已完成编辑器配置扫描导入') }} />
      {result && <p className="settings-inline-status" role="status">{result}</p>}
    </SettingsSection>
  )
}

/**
 * Renders archived threads list with individual and bulk restore actions.
 */
export function ArchivedSettings({
  count,
  archivedThreads,
  onRestoreThread,
  onRestoreAll,
  onAction,
}: {
  count: number
  archivedThreads: Thread[]
  onRestoreThread?: (id: string) => void
  onRestoreAll?: () => void
  onAction?: (message: string) => void
}) {
  return (
    <SettingsSection title={`已归档的聊天（${count}）`}>
      {archivedThreads.length === 0 ? (
        <div className="settings-empty">
          <h3>暂无已归档的聊天</h3>
          <p>在左侧对话右键菜单或顶部菜单点击“归档对话”后，会集中显示在这里供随时恢复。</p>
        </div>
      ) : (
        <>
          {archivedThreads.map((thread) => (
            <ActionRow
              key={thread.id}
              label={thread.title}
              description={`${thread.preview} · ${thread.updatedAt}`}
              actionLabel={<><RotateCcw size={13} /> 恢复到侧栏</>}
              onAction={() => onRestoreThread?.(thread.id)}
            />
          ))}
          <button type="button" className="settings-secondary-button" onClick={() => { onRestoreAll?.(); onAction?.('已恢复所有归档对话') }}>
            恢复全部归档对话
          </button>
        </>
      )}
    </SettingsSection>
  )
}

/**
 * Renders local device cache and workspace snapshot storage cleanup controls.
 */
export function StorageSettings({ onAction }: { onAction?: (message: string) => void }) {
  const [cacheMb, setCacheMb] = useState(42)
  const [snapshotMb, setSnapshotMb] = useState(18)
  return (
    <SettingsSection title="设备存储">
      <ActionRow
        label="本地演示预览缓存"
        description={`当前占用 ${cacheMb} MB 内存与会话索引。`}
        disabled={cacheMb === 0}
        actionLabel={cacheMb === 0 ? '已清理' : '清理缓存'}
        onAction={() => { setCacheMb(0); onAction?.('已清理 42 MB 本地演示缓存') }}
      />
      <ActionRow
        label="工作区历史快照"
        description={`保存最近 Diff 与终端滚动输出（${snapshotMb} MB）。`}
        disabled={snapshotMb === 0}
        actionLabel={snapshotMb === 0 ? '0 MB' : '清理快照'}
        onAction={() => { setSnapshotMb(0); onAction?.('已释放 18 MB 快照存储') }}
      />
    </SettingsSection>
  )
}

/**
 * Renders environment, automation, browser, cloud, and external integration sections.
 */
export function IntegrationSettings({
  section,
  preferences,
  onPreferenceChange,
  onAction,
}: {
  section: string
  preferences: Preferences
  onPreferenceChange: PreferenceChangeHandler
  onAction?: (message: string) => void
}) {
  if (section === 'passwords') {
    return (
      <SettingsSection title="密码与本地凭据">
        <SwitchRow label="允许浏览器插件使用临时会话密钥" description="仅在内存沙盒传递一次性授权，不写入磁盘明文" checked={preferences.savePasswords} onChange={(v) => onPreferenceChange('savePasswords', v)} />
        <ActionRow label="清除自动填表缓存" description="立即注销所有演示 OAuth 凭据句柄。" actionLabel="立即清除" onAction={() => onAction?.('已重置演示凭据状态')} />
      </SettingsSection>
    )
  }
  if (section === 'computer') {
    return (
      <SettingsSection title="电脑操控与桌面辅助权限">
        <SelectRow label="自动化控制授权策略" description="控制桌面助手触发点击、输入与截图的审批级别" value={preferences.computerControlLevel} options={[{ id: 'ask', label: '敏感操作前确认' }, { id: 'workspace-only', label: '仅限当前应用窗口' }, { id: 'full', label: '自动连续执行' }]} onChange={(v) => onPreferenceChange('computerControlLevel', v as Preferences['computerControlLevel'])} />
        <ActionRow label="辅助功能权限诊断" description="演示模式可在浏览器标签内完成全量视觉检验。" actionLabel="测试通道" onAction={() => onAction?.('浏览器端交互接管通道正常')} />
      </SettingsSection>
    )
  }
  if (section === 'history') {
    return (
      <SettingsSection title="电脑历史记录保留策略">
        <SelectRow label="时间线自动保留天数" description="控制最近应用切换、页面抓取与终端记录的保存窗口" value={String(preferences.historyRetentionDays)} options={[{ id: '7', label: '7 天' }, { id: '30', label: '30 天' }, { id: '90', label: '90 天' }]} onChange={(v) => onPreferenceChange('historyRetentionDays', Number(v))} />
        <ActionRow label="清空操作时间线" description="只清空浏览器演示态历史，不影响工作区文件。" actionLabel="清空记录" onAction={() => onAction?.('已清空历史时间线')} />
      </SettingsSection>
    )
  }
  if (section === 'snapshots') {
    return (
      <SettingsSection title="自动工作区快照">
        <SelectRow label="自动保存检查点时机" description="多文件重排前先创建可一键回滚的快速快照" value={preferences.autoSnapshotInterval} options={[{ id: '每次重大修改前', label: '每次重大修改前' }, { id: '每小时一次', label: '每小时一次' }, { id: '仅手动触发', label: '仅手动触发' }]} onChange={(v) => onPreferenceChange('autoSnapshotInterval', v)} />
        <ActionRow label="立即生成工作区快照" description="记录当前 `VISION.md`、`theme.css` 等工作区态。" actionLabel="创建快照" onAction={() => onAction?.('已创建工作区检查点快照')} />
      </SettingsSection>
    )
  }
  if (section === 'browser') {
    return (
      <SettingsSection title="内置与接力浏览器">
        <SwitchRow label="启用 Codex 内置浏览器预览" description="支持在右侧工作区标签页直接挂载页面预览" checked={preferences.browserRelayEnabled} onChange={(v) => onPreferenceChange('browserRelayEnabled', v)} />
        <SwitchRow label="屏蔽第三方跟踪脚本" description="打开外部参考网页时自动过滤分析与弹窗脚本" checked={preferences.browserBlockTrackers} onChange={(v) => onPreferenceChange('browserBlockTrackers', v)} />
      </SettingsSection>
    )
  }
  if (section === 'cloud-computer') {
    return (
      <SettingsSection title="云端开发容器算力">
        <SelectRow label="首选云电脑区域" description="选择最低延迟的沙盒集群节点" value={preferences.cloudComputerRegion} options={[{ id: 'us-west-2 (Oregon)', label: 'us-west-2 (Oregon)' }, { id: 'ap-northeast-1 (Tokyo)', label: 'ap-northeast-1 (Tokyo)' }, { id: 'eu-central-1 (Frankfurt)', label: 'eu-central-1 (Frankfurt)' }]} onChange={(v) => onPreferenceChange('cloudComputerRegion', v)} />
        <SelectRow label="空闲自动挂起" description="节省算力限额并保留磁盘状态" value={preferences.cloudComputerIdleSleep} options={[{ id: '15 分钟后休眠', label: '15 分钟后休眠' }, { id: '1 小时后休眠', label: '1 小时后休眠' }, { id: '保持常驻', label: '保持常驻' }]} onChange={(v) => onPreferenceChange('cloudComputerIdleSleep', v)} />
      </SettingsSection>
    )
  }
  if (section === 'coding') {
    return (
      <SettingsSection title="编码与 Git 自动化">
        <SwitchRow label="代码修改后自动触发构建测试" description="每次写入重要模块后自动验证 `tsc` 与单元测试" checked={preferences.codingAutoRunTests} onChange={(v) => onPreferenceChange('codingAutoRunTests', v)} />
        <SwitchRow label="默认以独立 Worktree 启动任务" description="避免多线程并发编辑覆盖同一份工作区拷贝" checked={preferences.codingWorktreeDefault} onChange={(v) => onPreferenceChange('codingWorktreeDefault', v)} />
      </SettingsSection>
    )
  }
  if (section === 'hooks') {
    return (
      <SettingsSection title="生命周期钩子 (Hooks)">
        <SwitchRow label="Pre-Commit 类型检查钩子" description="拦截未通过类型校验的自动提交操作" checked={preferences.hooksPreCommit} onChange={(v) => onPreferenceChange('hooksPreCommit', v)} />
        <SwitchRow label="Post-Turn 摘要汇报钩子" description="每轮完成修改后自动更新右侧摘要与变更卡片" checked={preferences.hooksPostTurn} onChange={(v) => onPreferenceChange('hooksPostTurn', v)} />
      </SettingsSection>
    )
  }
  if (section === 'connections') {
    return (
      <SettingsSection title="外部服务连接">
        <SwitchRow label="GitHub Pull Requests 与仓库同步" description="为代码审查收件箱与分支对比提供只读上下文" checked={preferences.connectedGitHub} onChange={(v) => onPreferenceChange('connectedGitHub', v)} />
        <SwitchRow label="Google Drive 资料空间绑定" description="同步团队文档并在资料库中按分类检索" checked={preferences.connectedDrive} onChange={(v) => onPreferenceChange('connectedDrive', v)} />
      </SettingsSection>
    )
  }
  return (
    <SettingsSection title="Codex 云运行环境">
      <SelectRow label="默认容器基础镜像" description="用于云端并行作业与自动修复管道" value={preferences.codexCloudEnv} options={[{ id: 'node-22-mac-arm64', label: 'Node 22 + pnpm (ARM64)' }, { id: 'python-312-node-22', label: 'Python 3.12 + Node 22 Full' }, { id: 'rust-nightly-slim', label: 'Rust + Cargo Slim' }]} onChange={(v) => onPreferenceChange('codexCloudEnv', v)} />
      <ActionRow label="测试云端沙盒连通性" description="验证镜像拉取与凭据配置是否就绪。" actionLabel="测试连接" onAction={() => onAction?.('Codex 云环境验证通过（演示延迟 24ms）')} />
    </SettingsSection>
  )
}

/**
 * Renders demo data export and chat reset confirmation controls.
 */
export function DataSettings({
  usage,
  onResetChats,
  onAction,
}: {
  usage: DemoUsage
  onResetChats: () => void
  onAction?: (message: string) => void
}) {
  const [status, setStatus] = useState('')
  const [confirm, setConfirm] = useState(false)
  const timeouts = useSafeTimeout()
  return (
    <>
      <SettingsSection title="聊天历史">
        <ValueRow label="共享链接" description="当前没有共享链接。" value="0" />
        <ActionRow
          label="导出数据"
          description="下载一份本地演示 JSON，不会包含真实账户数据。"
          actionLabel="导出演示数据"
          onAction={() => {
            const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), demoUsage: usage, note: 'Local demonstration data only.' }, null, 2)], { type: 'application/json' })
            const url = URL.createObjectURL(blob)
            const anchor = document.createElement('a')
            anchor.href = url
            anchor.download = 'codex-ui-clone-demo-export.json'
            anchor.click()
            timeouts.set(() => URL.revokeObjectURL(url), 1000)
            setStatus('已生成演示数据导出。')
          }}
        />
      </SettingsSection>
      <SettingsSection title="聊天归档">
        <ActionRow
          label="清理本地演示聊天"
          description="删除当前页面中的所有演示聊天，并恢复初始示例。"
          buttonClassName="danger-button"
          actionLabel="删除所有聊天"
          onAction={() => setConfirm(true)}
        />
      </SettingsSection>
      {status && <p className="settings-inline-status" role="status">{status}</p>}
      <Modal open={confirm} onClose={() => setConfirm(false)} className="delete-dialog-modal" labelledBy="delete-chats-title">
        <div className="edit-field-dialog">
          <h2 id="delete-chats-title">删除所有聊天？</h2>
          <p>这是本地演示，只会重置当前页面中的聊天记录。</p>
          <div className="project-dialog__actions">
            <button type="button" className="settings-secondary-button" onClick={() => setConfirm(false)}>取消</button>
            <button type="button" className="danger-button" onClick={() => { setConfirm(false); onResetChats(); setStatus('本地演示聊天已重置。'); onAction?.('本地演示聊天已重置') }}>删除（演示）</button>
          </div>
        </div>
      </Modal>
    </>
  )
}
