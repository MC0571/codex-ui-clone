import { useState, type FormEvent } from 'react'
import { ChevronRight, Copy, Download } from 'lucide-react'
import { enterBehaviorOptions, notificationChannels, type Preferences } from '../../lib/preferences'
import { CodexSelect } from '../CodexControls'
import { Modal } from '../Modal'
import {
  SelectRow,
  SettingsSection,
  SwitchRow,
  ValueRow,
  type PreferenceChangeHandler,
  type SelectOption,
} from './SettingsPrimitives'
import './settings-overrides.css'

const DEFAULT_OUTSIDE_FOLDER = '~/Workspace/Codex'

const dictationLanguageOptions: SelectOption[] = [
  { id: '中文（普通话）', label: '中文（普通话）' },
  { id: 'English (US)', label: 'English (US)' },
  { id: '日本語', label: '日本語' },
]

const notificationChannelMeta: Record<string, { label: string; description: string }> = {
  codex: { label: 'Codex', description: '接收有关 Codex 任务的通知。' },
  dot: { label: 'dot', description: '接收来自你的 dot 的更新通知。' },
  personalization: { label: '个性化提示', description: '根据你与 ChatGPT 的对话获取实用推荐。' },
  tasks: { label: '任务', description: '当你创建的任务有更新时收到通知。' },
}

const nativeNotificationChannelOrder = ['codex', 'dot', 'personalization', 'tasks'] as const

function FinderBadgeIcon() {
  return (
    <svg viewBox="0 0 18 18" width="16" height="16" aria-hidden="true">
      <rect x="1.5" y="1.5" width="15" height="15" rx="3.5" fill="#2894ff" />
      <path d="M9.5 1.5h3.5A3.5 3.5 0 0 1 16.5 5v8a3.5 3.5 0 0 1-3.5 3.5H9.5c-1.2-3-1.6-6.2 0-15z" fill="#8fd0ff" />
      <path d="M6.2 6.2v1.6M11.8 6.2v1.6M5.8 11.4c1.9 1.5 4.5 1.5 6.4 0" stroke="#0b2848" strokeWidth="1.35" strokeLinecap="round" fill="none" />
    </svg>
  )
}

function ThemeMiniPreview({ mode }: { mode: 'system' | 'light' | 'dark' }) {
  if (mode === 'system') {
    return (
      <span className="theme-preview theme-preview--system" aria-hidden="true">
        <span className="theme-preview__half theme-preview__half--light">
          <span className="theme-preview__mini-sidebar">
            <span className="theme-preview__dots"><i /><i /><i /></span>
            <span className="theme-preview__bar" />
            <span className="theme-preview__bar is-short" />
            <span className="theme-preview__bar" />
          </span>
          <span className="theme-preview__mini-main">
            <span className="theme-preview__line is-accent" />
            <span className="theme-preview__line" />
          </span>
        </span>
        <span className="theme-preview__half theme-preview__half--dark">
          <span className="theme-preview__mini-main">
            <span className="theme-preview__line is-accent" />
            <span className="theme-preview__line" />
            <span className="theme-preview__line is-short" />
          </span>
        </span>
      </span>
    )
  }

  const isDark = mode === 'dark'
  return (
    <span className={`theme-preview ${isDark ? 'theme-preview--dark' : 'theme-preview--light'}`} aria-hidden="true">
      <span className="theme-preview__mini-sidebar">
        <span className="theme-preview__dots"><i /><i /><i /></span>
        <span className="theme-preview__bar" />
        <span className="theme-preview__bar is-short" />
        <span className="theme-preview__bar" />
        <span className="theme-preview__bar is-short" />
      </span>
      <span className="theme-preview__mini-main">
        <span className="theme-preview__line is-accent" />
        <span className="theme-preview__line" />
        <span className="theme-preview__line is-accent is-short" />
        <span className="theme-preview__line" />
      </span>
    </span>
  )
}

function normalizeNotificationSound(value: string): string {
  if (!value || value === 'default') return '默认'
  return value
}

function normalizeChannelValue(value: string | undefined, options: { id: string; label: string }[]): string {
  if (!value) return options[0]?.id ?? ''
  const byId = options.find((opt) => opt.id === value)
  if (byId) return byId.id
  const byLabel = options.find((opt) => opt.label === value)
  return byLabel?.id ?? options[0]?.id ?? ''
}

/**
 * Renders permissions, general folder/app defaults, language, and window preferences.
 */
export function GeneralSettings({
  preferences,
  onPreferenceChange,
  onAction,
}: {
  preferences: Preferences
  onPreferenceChange: PreferenceChangeHandler
  onAction?: (message: string) => void
}) {
  const [defaultPermissions, setDefaultPermissions] = useState(true)
  const [fullAccessPermissions, setFullAccessPermissions] = useState(true)
  const [outsideFolder, setOutsideFolder] = useState(DEFAULT_OUTSIDE_FOLDER)
  const [folderModalOpen, setFolderModalOpen] = useState(false)
  const [folderDraft, setFolderDraft] = useState(DEFAULT_OUTSIDE_FOLDER)

  function handleSaveFolder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const next = folderDraft.trim() || DEFAULT_OUTSIDE_FOLDER
    setOutsideFolder(next)
    setFolderModalOpen(false)
    onAction?.(`已更新项目外聊天文件夹：${next}`)
  }

  return (
    <>
      <SettingsSection title="权限">
        <SwitchRow
          label="默认权限"
          description="默认情况下，ChatGPT 可以读取和编辑其工作空间中的文件。需要时，它可以请求额外访问权限"
          checked={defaultPermissions}
          onChange={(value) => {
            setDefaultPermissions(value)
            onAction?.(value ? '已启用默认权限' : '已关闭默认权限')
          }}
        />
        <SwitchRow
          label="完整访问权限"
          description={(
            <>
              当 ChatGPT 以完整访问权限运行时，它无需你的批准即可编辑你电脑上的任何文件，并运行可访问网络的命令。这会显著增加数据丢失、泄露或意外行为的风险。
              <button
                type="button"
                className="settings-inline-link"
                onClick={() => onAction?.('完整访问权限允许在工作区外修改文件与执行联网命令（本地演示）')}
              >
                了解更多
              </button>
              关于风险升高的信息。
            </>
          )}
          checked={fullAccessPermissions}
          onChange={(value) => {
            setFullAccessPermissions(value)
            onAction?.(value ? '已开启完整访问权限（本地演示）' : '已关闭完整访问权限')
          }}
        />
      </SettingsSection>

      <SettingsSection title="常规">
        <div className="info-row">
          <div className="info-row__copy">
            <strong>项目外聊天文件夹</strong>
            <p>选择项目外新建聊天的文件存储位置</p>
          </div>
          <div className="settings-folder-controls">
            <span className="settings-folder-path">{outsideFolder}</span>
            <button
              type="button"
              className="settings-pill-button settings-pill-button--muted"
              onClick={() => {
                setFolderDraft(outsideFolder)
                setFolderModalOpen(true)
              }}
            >
              更改
            </button>
            <button
              type="button"
              className="settings-text-action"
              onClick={() => {
                setOutsideFolder(DEFAULT_OUTSIDE_FOLDER)
                onAction?.('已重置项目外聊天文件夹')
              }}
            >
              重置
            </button>
          </div>
        </div>
        <SelectRow
          label="默认文件打开位置"
          description="默认打开文件和文件夹的位置"
          value={preferences.defaultFileApp}
          options={[
            { id: 'finder', label: 'Finder', icon: <FinderBadgeIcon /> },
            { id: 'vscode', label: 'VS Code' },
            { id: 'cursor', label: 'Cursor' },
            { id: 'zed', label: 'Zed' },
          ]}
          onChange={(value) => onPreferenceChange('defaultFileApp', value)}
        />
        <SelectRow
          label="应用语言"
          description="选择菜单和控件的显示语言"
          value={preferences.interfaceLanguage}
          options={[
            { id: '简体中文', label: '简体中文' },
            { id: 'English', label: 'English' },
            { id: '日本語', label: '日本語' },
          ]}
          onChange={(value) => onPreferenceChange('interfaceLanguage', value)}
        />
        <SwitchRow
          label="在菜单栏中显示"
          description="关闭主窗口后，仍在 macOS 菜单栏中保留 ChatGPT"
          checked={preferences.showInMenuBar}
          onChange={(value) => onPreferenceChange('showInMenuBar', value)}
        />
        <SelectRow
          label="关闭窗口前确认"
          description="当按下关闭标签页快捷键会关闭窗口时显示警告"
          value={preferences.closeWindowConfirm}
          options={[
            { id: 'shortcut-only', label: '仅在使用“关闭”快捷键时' },
            { id: 'always', label: '始终确认' },
            { id: 'never', label: '直接关闭' },
          ]}
          onChange={(value) => onPreferenceChange('closeWindowConfirm', value)}
        />
        <SwitchRow
          label="默认使用完整视图"
          description="在新聊天中以完整视图打开内容标签页"
          checked={preferences.defaultFullView}
          onChange={(value) => onPreferenceChange('defaultFullView', value)}
        />
        <SwitchRow
          label="运行时防止系统休眠"
          description="在 ChatGPT 运行任务时，让电脑保持唤醒状态"
          checked={preferences.preventSleep}
          onChange={(value) => onPreferenceChange('preventSleep', value)}
        />
      </SettingsSection>

      <SettingsSection title="发送消息与编辑器">
        <SelectRow
          label="按 Enter 键"
          description="选择按 Enter 时发送提示词还是换行"
          value={preferences.enterBehavior}
          options={enterBehaviorOptions.map((item) => ({ id: item.id, label: item.label, description: item.description }))}
          onChange={(value) => onPreferenceChange('enterBehavior', value as Preferences['enterBehavior'])}
        />
        <SelectRow
          label="队列中的后续指令"
          description="当前生成尚未结束时新消息的处理方式"
          value={preferences.speed}
          options={[
            { id: 'standard', label: '排队等待完成' },
            { id: 'fast', label: '优先插队引导' },
          ]}
          onChange={(value) => onPreferenceChange('speed', value as Preferences['speed'])}
        />
        <SwitchRow label="启用提示词建议" description="在首页与空白线程显示场景快捷建议" checked={preferences.promptSuggestions} onChange={(value) => onPreferenceChange('promptSuggestions', value)} />
        <SwitchRow label="纯文本输入模式" description="关闭富文本粘贴格式并保留纯文本缩进" checked={preferences.plainTextEditor} onChange={(value) => onPreferenceChange('plainTextEditor', value)} />
        <SwitchRow label="显示上下文用量指示" description="在输入区下方展示上下文余量比例" checked={preferences.showContextUsage} onChange={(value) => onPreferenceChange('showContextUsage', value)} />
      </SettingsSection>

      <SettingsSection title="自动化与更新">
        <SelectRow
          label="自动归档周期"
          description="超过设定天数无更新的对话自动移入归档"
          value={preferences.autoArchive}
          options={[
            { id: 'never', label: '从不' },
            { id: '7-days', label: '7 天后' },
            { id: '30-days', label: '30 天后' },
            { id: '90-days', label: '90 天后' },
          ]}
          onChange={(value) => onPreferenceChange('autoArchive', value)}
        />
        <SwitchRow label="登录时启动 Codex" description="在 macOS 启动时自动打开应用" checked={preferences.loginAtStartup} onChange={(value) => onPreferenceChange('loginAtStartup', value)} />
        <SwitchRow label="恢复上次的窗口" description="重新打开上次使用的会话与项目" checked={preferences.restoreLastWindow} onChange={(value) => onPreferenceChange('restoreLastWindow', value)} />
        <SwitchRow label="启用插件体系" description="允许工作区会话调用已安装的第三方插件" checked={preferences.pluginsEnabled} onChange={(value) => onPreferenceChange('pluginsEnabled', value)} />
        <SwitchRow label="在空闲时更新应用" description="在电脑空闲时重启应用，以安装更新" checked={preferences.autoUpdate} onChange={(value) => onPreferenceChange('autoUpdate', value)} />
        <SwitchRow label="后台静默下载更新包" description="有新版本发布时自动预下载" checked={preferences.updateWhenIdle} onChange={(value) => onPreferenceChange('updateWhenIdle', value)} />
        <div className="settings-note">当前版本 158.0.8127.108 · 已是最新版本</div>
      </SettingsSection>

      <Modal open={folderModalOpen} onClose={() => setFolderModalOpen(false)} className="edit-field-modal" labelledBy="outside-folder-title">
        <form className="edit-field-dialog" onSubmit={handleSaveFolder}>
          <h2 id="outside-folder-title">更改项目外聊天文件夹</h2>
          <label className="project-field">
            <span>存储路径</span>
            <input value={folderDraft} onChange={(event) => setFolderDraft(event.currentTarget.value)} required />
          </label>
          <div className="project-dialog__actions">
            <button type="button" className="settings-secondary-button" onClick={() => setFolderModalOpen(false)}>取消</button>
            <button type="submit" className="primary-button">保存</button>
          </div>
        </form>
      </Modal>
    </>
  )
}

/**
 * Renders theme thumbnails, 5 native visual parameters, and collapsible advanced controls.
 */
export function AppearanceSettings({
  theme,
  preferences,
  onThemeChange,
  onPreferenceChange,
  onReset,
  onAction,
}: {
  theme: 'light' | 'dark' | 'system'
  preferences: Preferences
  onThemeChange: (theme: 'light' | 'dark' | 'system') => void
  onPreferenceChange: PreferenceChangeHandler
  onReset: () => void
  onAction?: (message: string) => void
}) {
  const [preset, setPreset] = useState('chatgpt')
  const [accentMode, setAccentMode] = useState('custom')
  const [accentColor, setAccentColor] = useState('#339CFF')
  const [advancedOpen, setAdvancedOpen] = useState(false)

  const themes: { id: 'system' | 'light' | 'dark'; label: string }[] = [
    { id: 'system', label: '跟随系统' },
    { id: 'light', label: '浅色' },
    { id: 'dark', label: '深色' },
  ]
  const fontOptions = [12, 13, 14, 15, 16].map((size) => ({ id: String(size), label: `${size} px` }))
  const isDarkPreview = theme === 'dark'
  const bgHex = isDarkPreview ? '#181818' : '#FFFFFF'
  const fgHex = isDarkPreview ? '#F5F5F7' : '#1A1C1F'

  const accentPalette: Record<string, string> = {
    custom: '#339CFF',
    blue: '#007AF9',
    indigo: '#635BFF',
    emerald: '#10A37F',
  }

  return (
    <>
      <SettingsSection title="视觉风格" className="settings-appearance-visual">
        <div className="info-row settings-color-mode-row">
          <div className="info-row__copy">
            <strong>颜色模式</strong>
            <p>使用浅色或深色模式，或跟随系统设置</p>
          </div>
          <div className="theme-grid" role="group" aria-label="颜色模式">
            {themes.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`theme-card${theme === item.id ? ' is-selected' : ''}`}
                aria-pressed={theme === item.id}
                aria-label={item.label}
                title={item.label}
                onClick={() => onThemeChange(item.id)}
              >
                <ThemeMiniPreview mode={item.id} />
                <span className="theme-card__label sr-only">{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="info-row settings-appearance-param-row">
          <div className="info-row__copy">
            <strong>主题</strong>
            <p>先选择一个预设，再调整其颜色和字体</p>
          </div>
          <div className="settings-appearance-controls">
            <button
              type="button"
              className="settings-icon-action"
              aria-label="导入浅色主题"
              title="导入浅色主题"
              onClick={() => onAction?.('主题预设导入仅用于本地演示')}
            >
              <Download size={15} strokeWidth={1.7} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="settings-icon-action"
              aria-label="复制浅色主题"
              title="复制浅色主题"
              onClick={() => onAction?.('已复制当前主题 JSON 预设')}
            >
              <Copy size={14} strokeWidth={1.7} aria-hidden="true" />
            </button>
            <CodexSelect
              ariaLabel="主题"
              align="end"
              value={preset}
              onChange={(value) => {
                setPreset(value)
                onAction?.(`已切换主题预设：${value}`)
              }}
              options={[
                { value: 'chatgpt', label: 'ChatGPT', icon: <span className="appearance-aa-badge">Aa</span> },
                { value: 'codex', label: 'Codex', icon: <span className="appearance-aa-badge">Aa</span> },
                { value: 'slate', label: 'Slate', icon: <span className="appearance-aa-badge">Aa</span> },
              ]}
            />
          </div>
        </div>

        <div className="info-row settings-appearance-param-row">
          <div className="info-row__copy">
            <strong>强调色</strong>
            <p>设置高亮显示和选中控件的颜色</p>
          </div>
          <div className="settings-appearance-controls">
            <CodexSelect
              ariaLabel="强调色预设"
              align="end"
              value={accentMode}
              onChange={(value) => {
                setAccentMode(value)
                setAccentColor(accentPalette[value] ?? '#339CFF')
              }}
              options={[
                { value: 'custom', label: '自定义' },
                { value: 'blue', label: '默认蓝' },
                { value: 'indigo', label: '靛紫' },
                { value: 'emerald', label: '翡翠绿' },
              ]}
            />
            <button
              type="button"
              className="appearance-swatch-pill"
              aria-label={`强调色 ${accentColor}`}
              onClick={() => {
                const cycle = ['#339CFF', '#007AF9', '#635BFF', '#10A37F']
                const next = cycle[(cycle.indexOf(accentColor) + 1) % cycle.length]
                setAccentColor(next)
                onAction?.(`强调色已切换为 ${next}`)
              }}
            >
              <span className="appearance-swatch-pill__dot" style={{ background: accentColor }} aria-hidden="true" />
              <span>{accentColor}</span>
            </button>
          </div>
        </div>

        <div className="info-row settings-appearance-param-row">
          <div className="info-row__copy">
            <strong>背景</strong>
            <p>设置应用内容的背景颜色</p>
          </div>
          <span className="appearance-swatch-pill">
            <span className="appearance-swatch-pill__dot is-bordered" style={{ background: bgHex }} aria-hidden="true" />
            <span>{bgHex}</span>
          </span>
        </div>

        <div className="info-row settings-appearance-param-row">
          <div className="info-row__copy">
            <strong>前景</strong>
            <p>选择主要文本颜色</p>
          </div>
          <span className="appearance-swatch-pill">
            <span className="appearance-swatch-pill__dot" style={{ background: fgHex }} aria-hidden="true" />
            <span>{fgHex}</span>
          </span>
        </div>

        <SelectRow
          rowClassName="settings-appearance-param-row"
          label="字体"
          description="设置菜单和控件的字体"
          value={preferences.interfaceFont}
          options={[
            { id: 'system', label: '系统' },
            { id: 'serif', label: '衬线' },
            { id: 'mono', label: '等宽' },
          ]}
          onChange={(value) => onPreferenceChange('interfaceFont', value)}
        />
      </SettingsSection>

      <div className="appearance-footer">
        <button
          type="button"
          className={`appearance-advanced-toggle${advancedOpen ? ' is-open' : ''}`}
          aria-expanded={advancedOpen}
          onClick={() => setAdvancedOpen((current) => !current)}
        >
          <span>高级</span>
          <ChevronRight size={14} strokeWidth={1.8} aria-hidden="true" />
        </button>
        <button type="button" className="settings-secondary-button settings-reset" onClick={onReset}>
          重置为默认设置
        </button>
      </div>

      {advancedOpen && (
        <SettingsSection title="高级外观与差异视图">
          <SelectRow label="界面字号" description="菜单、按钮和控件的基础字号" value={String(preferences.interfaceFontSize)} options={fontOptions} onChange={(value) => onPreferenceChange('interfaceFontSize', Number(value))} />
          <SelectRow label="内容字号" description="对话正文的基础字号" value={String(preferences.contentFontSize)} options={fontOptions} onChange={(value) => onPreferenceChange('contentFontSize', Number(value))} />
          <SelectRow label="代码字号" description="代码块和差异视图的字号" value={String(preferences.codeFontSize)} options={fontOptions} onChange={(value) => onPreferenceChange('codeFontSize', Number(value))} />
          <SelectRow label="代码字体" description="代码和终端使用的字体" value={preferences.codeFont} options={[{ id: 'mono', label: '等宽' }, { id: 'serif', label: '衬线' }]} onChange={(value) => onPreferenceChange('codeFont', value)} />
          <div className="info-row">
            <div className="info-row__copy">
              <strong>界面对比度（{preferences.contrast}%）</strong>
              <p>调整边框与面板表面灰度反差强度</p>
            </div>
            <input
              type="range"
              min={20}
              max={90}
              value={preferences.contrast}
              aria-label="界面对比度"
              onChange={(event) => onPreferenceChange('contrast', Number(event.currentTarget.value))}
            />
          </div>
          <SwitchRow label="半透明侧边栏" description="在侧边栏使用轻薄的透明材质" checked={preferences.translucentSidebar} onChange={(value) => onPreferenceChange('translucentSidebar', value)} />
          <SwitchRow label="全宽显示" description="让对话阅读列填满可用宽度" checked={preferences.fullWidth} onChange={(value) => onPreferenceChange('fullWidth', value)} />
          <SwitchRow label="差异彩色增删底纹" description="使用绿/红背景标识增删变更行" checked={preferences.diffColorMarks} onChange={(value) => onPreferenceChange('diffColorMarks', value)} />
          <SwitchRow label="显式 +/- 行前缀" description="在差异视图左侧始终保留加减号标记" checked={preferences.diffSignMarks} onChange={(value) => onPreferenceChange('diffSignMarks', value)} />
          <SwitchRow label="智能标点替换" description="输入连字符或引号时自动转为印刷标点" checked={preferences.smartPunctuation} onChange={(value) => onPreferenceChange('smartPunctuation', value)} />
          <SwitchRow label="拼写自动检查" description="在输入框与文档编辑器中标注拼写提示" checked={preferences.spellCheck} onChange={(value) => onPreferenceChange('spellCheck', value)} />
          <SwitchRow label="亚像素字体平滑" description="在高分屏上启用柔和灰度抗锯齿" checked={preferences.fontSmoothing} onChange={(value) => onPreferenceChange('fontSmoothing', value)} />
          <SwitchRow label="使用指针光标" description="在可交互控件上显示指针" checked={preferences.pointerCursor} onChange={(value) => onPreferenceChange('pointerCursor', value)} />
        </SettingsSection>
      )}
    </>
  )
}

/**
 * Renders voice dictation behavior and audio input device preferences.
 */
export function VoiceSettings({
  preferences,
  onPreferenceChange,
}: {
  preferences: Preferences
  onPreferenceChange: PreferenceChangeHandler
}) {
  return (
    <>
      <SettingsSection title="语音输入">
        <SwitchRow label="启用语音输入" description="允许在输入框中使用听写与语音通道按钮" checked={preferences.voiceEnabled} onChange={(v) => onPreferenceChange('voiceEnabled', v)} />
        <SwitchRow label="听写完毕自动发送" description="关闭时先将识别文本填入输入框由你确认" checked={preferences.voiceAutoSend} onChange={(v) => onPreferenceChange('voiceAutoSend', v)} />
        <SwitchRow label="显示声波可视化" description="语音听写期间在输入框上方显示声波条动画" checked={preferences.audioVisualization} onChange={(v) => onPreferenceChange('audioVisualization', v)} />
        <SelectRow label="听写语言" description="用于语音转写的识别语言" value={preferences.dictationLanguage} options={dictationLanguageOptions} onChange={(v) => onPreferenceChange('dictationLanguage', v)} />
      </SettingsSection>
      <SettingsSection title="音频设备">
        <ValueRow label="输入设备" description="使用系统当前默认麦克风设备。" value="系统默认" />
      </SettingsSection>
    </>
  )
}

/**
 * Renders desktop notification triggers, sound selection, and channel routing.
 */
export function NotificationSettings({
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
      <SettingsSection title="桌面通知">
        <SelectRow
          label="轮次完成通知"
          description="设置 ChatGPT 完成后何时提醒你"
          triggerClassName="settings-select-timing"
          value={preferences.notificationTiming}
          options={[
            { id: 'focused', label: '仅在聚焦时', description: '仅当应用在前台时通知' },
            { id: 'unfocused', label: '仅在未聚焦时', description: '在后台完成时通知' },
            { id: 'always', label: '始终', description: '无论是否在应用中都会通知' },
          ]}
          onChange={(value) => onPreferenceChange('notificationTiming', value as Preferences['notificationTiming'])}
        />
        <SwitchRow label="启用权限通知" description="当对话串需要你批准时显示提醒" checked={preferences.permissionNotifications} onChange={(value) => onPreferenceChange('permissionNotifications', value)} />
        <SwitchRow label="启用问题通知" description="当对话串中有人提问时显示提醒" checked={preferences.questionNotifications} onChange={(value) => onPreferenceChange('questionNotifications', value)} />
        <SwitchRow label="启用 dot 通知" description="当 dot 向你发送消息或需要你提供意见时显示提醒" checked={preferences.dotNotifications} onChange={(value) => onPreferenceChange('dotNotifications', value)} />
        <SelectRow
          label="通知提示音"
          description="任务完成、请求权限和提问时的提示音"
          triggerClassName="settings-select-sound"
          value={normalizeNotificationSound(preferences.notificationSound)}
          options={['默认', '经典', '无', 'Basso', 'Glass', 'Ping', 'Pop', 'Purr', 'Tink'].map((item) => ({ id: item, label: item }))}
          onChange={(value) => onPreferenceChange('notificationSound', value)}
        />
      </SettingsSection>
      <SettingsSection title="ChatGPT 通知">
        {nativeNotificationChannelOrder.map((key) => {
          const options = notificationChannels[key] ?? [{ id: 'push', label: '推送' }]
          const meta = notificationChannelMeta[key]
          return (
            <SelectRow
              key={key}
              label={meta.label}
              description={key === 'tasks' ? (
                <>
                  {meta.description}
                  <button
                    type="button"
                    className="settings-inline-sublink"
                    onClick={() => onAction?.('请在左侧边栏「定时任务」中管理任务通知')}
                  >
                    管理任务
                  </button>
                </>
              ) : meta.description}
              value={normalizeChannelValue(preferences.notificationChannels[key], options)}
              options={options}
              onChange={(value) => onPreferenceChange('notificationChannels', { ...preferences.notificationChannels, [key]: value })}
            />
          )
        })}
      </SettingsSection>
    </>
  )
}
