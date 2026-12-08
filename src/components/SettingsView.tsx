import { useEffect, useRef, useState } from 'react'
import type { Thread } from '../lib/data'
import type { DemoProfile, DemoUsage } from '../lib/demo-account'
import type { PluginItem } from '../lib/entries'
import type { Preferences } from '../lib/preferences'
import {
  AccountSettings,
  GiftSettings,
  ParentalSettings,
  TrustedSettings,
  UsageSettings,
} from './settings/AccountSettingsSection'
import { AppDetailView } from './settings/AppDetailView'
import {
  AppearanceSettings,
  GeneralSettings,
  NotificationSettings,
  VoiceSettings,
} from './settings/GeneralAppearanceSections'
import {
  ArchivedSettings,
  ConfigSettings,
  DataSettings,
  INTEGRATION_SECTIONS,
  ImportSettings,
  IntegrationSettings,
  MiniSettings,
  PersonalizationSettings,
  PluginSettings,
  ShortcutsSettingsSection,
  StorageSettings,
} from './settings/WorkspaceIntegrationsSections'
import './settings/settings-overrides.css'

export interface SettingsViewProps {
  section: string
  theme: 'light' | 'dark' | 'system'
  preferences: Preferences
  onPreferenceChange: <K extends keyof Preferences>(key: K, value: Preferences[K]) => void
  onThemeChange: (theme: 'light' | 'dark' | 'system') => void
  onResetPreferences: () => void
  onAction?: (message: string) => void
  onBrowseCustomization?: () => void
  installedPlugins?: PluginItem[]
  profile: DemoProfile
  onProfileChange: (profile: DemoProfile) => void
  usage: DemoUsage
  onResetChats: () => void
  archivedCount: number
  archivedThreads?: Thread[]
  onRestoreThread?: (id: string) => void
  onRestoreAllArchived?: () => void
}

const titles: Record<string, { title: string; subtitle: string }> = {
  account: { title: '账户', subtitle: '查看你的账户详情' },
  general: { title: '常规', subtitle: '设置应用语言和其他偏好' },
  appearance: { title: '外观', subtitle: '选择应用中显示的颜色和字体' },
  notifications: { title: '通知', subtitle: '选择要接收的通知及接收方式' },
  shortcuts: { title: '键盘快捷键', subtitle: '查看并更改键盘快捷键' },
  plugins: { title: '插件', subtitle: '管理插件、技能和 MCP' },
  voice: { title: '语音', subtitle: '设置语音输入、朗读与音频设备' },
  personalization: { title: '个性化', subtitle: '告诉 Codex 你的偏好与工作方式' },
  mini: { title: '迷你界面和智能伙伴', subtitle: '设置浮动窗口与快捷入口' },
  parental: { title: '家长控制', subtitle: '管理家庭成员的可用功能与时限' },
  trusted: { title: '受信任联系人', subtitle: '管理可以协助恢复账户的联系人' },
  usage: { title: '使用情况和计费', subtitle: '查看套餐用量与账单记录' },
  gift: { title: '购买礼品卡', subtitle: '为团队成员或朋友购买 Codex 演示礼品卡' },
  config: { title: '配置', subtitle: '所选计算机上运行的任务的默认设置' },
  import: { title: '导入', subtitle: '从其他工具迁移聊天与项目' },
  archived: { title: '已归档的聊天', subtitle: '查看和恢复已归档的会话' },
  storage: { title: '设备存储', subtitle: '管理本机缓存与离线文件' },
  data: { title: '数据管理', subtitle: '导出或删除你的数据' },
  passwords: { title: '密码与钥匙串', subtitle: '管理本地代理会话的自动填充凭据策略' },
  computer: { title: '电脑操控', subtitle: '配置桌面辅助点击、窗口录制与输入授权级别' },
  history: { title: '电脑历史记录', subtitle: '管理屏幕事件、剪贴板与应用操作保留时长' },
  snapshots: { title: '应用快照', subtitle: '在关键文件改写前自动保存工作区状态检查点' },
  browser: { title: '浏览器', subtitle: '配置 Codex 内置浏览器与代理接力规则' },
  'cloud-computer': { title: '云电脑', subtitle: '选择远端沙盒区域、算力规格与休眠策略' },
  coding: { title: '编码', subtitle: '设置自动单测执行、Git Worktree 与终端行为' },
  hooks: { title: '钩子', subtitle: '配置工具调用前后与提交前的自动化生命周期钩子' },
  connections: { title: '连接', subtitle: '授权和管理外部仓库与云端驱动器同步连接' },
  'codex-cloud': { title: 'Codex 云', subtitle: '管理默认云端容器镜像与异步任务并发' },
}

const integrationSectionSet = new Set<string>(INTEGRATION_SECTIONS)

/**
 * Renders the settings workspace shell and routes to the active settings section.
 */
export function SettingsView({
  section,
  theme,
  preferences,
  onPreferenceChange,
  onThemeChange,
  onResetPreferences,
  onAction,
  onBrowseCustomization,
  installedPlugins = [],
  profile,
  onProfileChange,
  usage,
  onResetChats,
  archivedCount,
  archivedThreads = [],
  onRestoreThread,
  onRestoreAllArchived,
}: SettingsViewProps) {
  const meta = titles[section] ?? titles.account
  const headingRef = useRef<HTMLHeadingElement>(null)
  const [selectedApp, setSelectedApp] = useState<PluginItem | null>(null)

  useEffect(() => {
    setSelectedApp(null)
    const frame = window.requestAnimationFrame(() => headingRef.current?.focus({ preventScroll: true }))
    return () => window.cancelAnimationFrame(frame)
  }, [section])

  if (section === 'plugins' && selectedApp) {
    return (
      <main className="main-panel settings-page">
        <AppDetailView
          app={selectedApp}
          onBack={() => setSelectedApp(null)}
          onAction={onAction}
          onBrowseDetails={() => {
            setSelectedApp(null)
            onBrowseCustomization?.()
          }}
        />
      </main>
    )
  }

  return (
    <main className="main-panel settings-page">
      <div className="settings-content">
        <header className="settings-content__header">
          <h1 ref={headingRef} tabIndex={-1}>{meta.title}</h1>
          <p>{meta.subtitle}</p>
        </header>
        {section === 'account' && <AccountSettings profile={profile} onProfileChange={onProfileChange} usage={usage} onAction={onAction} />}
        {section === 'general' && <GeneralSettings preferences={preferences} onPreferenceChange={onPreferenceChange} onAction={onAction} />}
        {section === 'appearance' && <AppearanceSettings theme={theme} preferences={preferences} onThemeChange={onThemeChange} onPreferenceChange={onPreferenceChange} onReset={onResetPreferences} onAction={onAction} />}
        {section === 'notifications' && <NotificationSettings preferences={preferences} onPreferenceChange={onPreferenceChange} onAction={onAction} />}
        {section === 'shortcuts' && (
          <ShortcutsSettingsSection
            overrides={preferences.shortcutOverrides}
            onChange={(overrides) => onPreferenceChange('shortcutOverrides', overrides)}
            enterBehavior={preferences.enterBehavior}
            onEnterBehaviorChange={(value) => onPreferenceChange('enterBehavior', value)}
          />
        )}
        {section === 'config' && <ConfigSettings preferences={preferences} onPreferenceChange={onPreferenceChange} onAction={onAction} />}
        {section === 'usage' && <UsageSettings usage={usage} profile={profile} onAction={onAction} />}
        {section === 'gift' && <GiftSettings onAction={onAction} />}
        {section === 'voice' && <VoiceSettings preferences={preferences} onPreferenceChange={onPreferenceChange} />}
        {section === 'personalization' && <PersonalizationSettings preferences={preferences} onPreferenceChange={onPreferenceChange} onAction={onAction} />}
        {section === 'mini' && <MiniSettings preferences={preferences} onPreferenceChange={onPreferenceChange} onAction={onAction} />}
        {section === 'parental' && <ParentalSettings preferences={preferences} onPreferenceChange={onPreferenceChange} onAction={onAction} />}
        {section === 'trusted' && <TrustedSettings preferences={preferences} onPreferenceChange={onPreferenceChange} onAction={onAction} />}
        {section === 'import' && <ImportSettings onAction={onAction} />}
        {section === 'archived' && <ArchivedSettings count={archivedCount} archivedThreads={archivedThreads} onRestoreThread={onRestoreThread} onRestoreAll={onRestoreAllArchived} onAction={onAction} />}
        {section === 'storage' && <StorageSettings onAction={onAction} />}
        {section === 'data' && <DataSettings usage={usage} onResetChats={onResetChats} onAction={onAction} />}
        {section === 'plugins' && (
          <PluginSettings
            installed={installedPlugins}
            onBrowseCustomization={onBrowseCustomization}
            onSelectApp={setSelectedApp}
            onAction={onAction}
          />
        )}
        {integrationSectionSet.has(section) && <IntegrationSettings section={section} preferences={preferences} onPreferenceChange={onPreferenceChange} onAction={onAction} />}
      </div>
    </main>
  )
}

export default SettingsView
