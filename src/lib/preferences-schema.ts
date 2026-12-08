import type { DemoProfile } from './demo-account'
import type { ShortcutOverrides } from './shortcuts'

export type Theme = 'light' | 'dark' | 'system'
export type EnterBehavior = 'enter-send' | 'enter-newline' | 'always-enter-send'
export type NotificationTiming = 'focused' | 'unfocused' | 'always'
export type Choice = { id: string; label: string; description?: string }

export interface Preferences {
  theme: Theme
  interfaceLanguage: string
  dictationLanguage: string
  loginAtStartup: boolean
  restoreLastWindow: boolean
  autoUpdate: boolean
  interfaceFontSize: number
  contentFontSize: number
  codeFontSize: number
  interfaceFont: string
  contentFont: string
  codeFont: string
  contrast: number
  translucentSidebar: boolean
  smartPunctuation: boolean
  fullWidth: boolean
  diffColorMarks: boolean
  diffSignMarks: boolean
  pointerCursor: boolean
  spellCheck: boolean
  fontSmoothing: boolean
  enterBehavior: EnterBehavior
  enterNewline: 'meta-enter' | 'always-meta-enter'
  autoArchive: string
  speed: 'standard' | 'fast'
  closeWindowConfirm: string
  defaultFileApp: string
  showInMenuBar: boolean
  defaultFullView: boolean
  preventSleep: boolean
  pluginsEnabled: boolean
  updateWhenIdle: boolean
  promptSuggestions: boolean
  plainTextEditor: boolean
  showContextUsage: boolean
  notificationTiming: NotificationTiming
  permissionNotifications: boolean
  questionNotifications: boolean
  dotNotifications: boolean
  notificationSound: string
  notificationChannels: Record<string, string>
  confetti: boolean
  audioVisualization: boolean
  configScope: string
  approvalPolicy: string
  sandboxMode: string
  webSearchMode: string
  outputDetail: string
  reasoningSummary: string
  workspaceTools: boolean
  shortcutOverrides: ShortcutOverrides
  profile: DemoProfile
  voiceEnabled: boolean
  voiceAutoSend: boolean
  customInstructions: string
  responseStyle: 'balanced' | 'concise' | 'detailed'
  miniEnabled: boolean
  miniCorner: 'bottom-right' | 'top-right' | 'center'
  parentalEnabled: boolean
  parentalDailyLimitMinutes: number
  trustedContacts: string[]
  savePasswords: boolean
  computerControlLevel: 'ask' | 'workspace-only' | 'full'
  historyRetentionDays: number
  autoSnapshotInterval: string
  browserRelayEnabled: boolean
  browserBlockTrackers: boolean
  cloudComputerRegion: string
  cloudComputerIdleSleep: string
  codingAutoRunTests: boolean
  codingWorktreeDefault: boolean
  hooksPreCommit: boolean
  hooksPostTurn: boolean
  connectedGitHub: boolean
  connectedDrive: boolean
  codexCloudEnv: string
}

export const queueBehaviorOptions: Choice[] = [
  { id: 'queue', label: '排队', description: '运行中发送的新消息等待当前回复结束' },
  { id: 'steer', label: '引导', description: '允许新消息改变当前运行的方向' },
]

export const enterBehaviorOptions: Choice[] = [
  { id: 'enter-send', label: '按 Enter 键', description: '按 Enter 发送，按 ⇧ Enter 换行' },
  { id: 'enter-newline', label: '按 ⌘ + Enter 换行', description: 'Enter 发送；⌘ Enter 插入换行' },
  { id: 'always-enter-send', label: '始终按 ⌘ + Enter', description: '⌘ Enter 发送' },
]

export const notificationChannels: Record<string, Choice[]> = {
  codex: [{ id: 'push', label: '推送' }],
  dot: [{ id: 'push', label: '推送' }],
  personalization: [{ id: 'push', label: '推送' }],
  tasks: [{ id: 'push', label: '推送' }],
  usage: [{ id: 'push', label: '推送' }, { id: 'email', label: '电子邮件' }],
  health: [{ id: 'push', label: '推送' }],
  replies: [{ id: 'push', label: '推送' }],
  groupChat: [{ id: 'push', label: '推送' }],
  marketing: [{ id: 'push', label: '推送' }, { id: 'email', label: '电子邮件' }],
  library: [{ id: 'email', label: '电子邮件' }],
  projects: [{ id: 'email', label: '电子邮件' }],
}

const defaultProfile: DemoProfile = {
  name: 'Marchen',
  username: 'marchen',
  email: 'marchen@example.com',
  builderName: 'Marchen',
}

export const PREFERENCES_STORAGE_KEY = ['codex', 'ui', 'clone', 'preferences', 'v1'].join('-')

export const defaultPreferences: Preferences = {
  theme: 'light',
  interfaceLanguage: '简体中文',
  dictationLanguage: '中文（普通话）',
  loginAtStartup: true,
  restoreLastWindow: true,
  autoUpdate: true,
  interfaceFontSize: 14,
  contentFontSize: 15,
  codeFontSize: 12,
  interfaceFont: 'system',
  contentFont: 'system',
  codeFont: 'mono',
  contrast: 39,
  translucentSidebar: false,
  smartPunctuation: true,
  fullWidth: false,
  diffColorMarks: true,
  diffSignMarks: false,
  pointerCursor: false,
  spellCheck: true,
  fontSmoothing: true,
  enterBehavior: 'enter-send',
  enterNewline: 'meta-enter',
  autoArchive: '30-days',
  speed: 'standard',
  closeWindowConfirm: 'shortcut-only',
  defaultFileApp: 'finder',
  showInMenuBar: true,
  defaultFullView: true,
  preventSleep: true,
  pluginsEnabled: true,
  updateWhenIdle: true,
  promptSuggestions: true,
  plainTextEditor: false,
  showContextUsage: true,
  notificationTiming: 'unfocused',
  permissionNotifications: true,
  questionNotifications: true,
  dotNotifications: true,
  notificationSound: 'default',
  notificationChannels: Object.fromEntries(Object.entries(notificationChannels).map(([key, choices]) => [key, choices[0].label])),
  confetti: false,
  audioVisualization: false,
  configScope: '用户配置',
  approvalPolicy: '按请求',
  sandboxMode: '完整访问权限',
  webSearchMode: '自动',
  outputDetail: '标准',
  reasoningSummary: '自动',
  workspaceTools: true,
  shortcutOverrides: {},
  profile: { ...defaultProfile },
  voiceEnabled: true,
  voiceAutoSend: false,
  customInstructions: '',
  responseStyle: 'balanced',
  miniEnabled: false,
  miniCorner: 'bottom-right',
  parentalEnabled: false,
  parentalDailyLimitMinutes: 120,
  trustedContacts: ['Codex Reviewer (@codex_reviewer)'],
  savePasswords: false,
  computerControlLevel: 'ask',
  historyRetentionDays: 30,
  autoSnapshotInterval: '每次重大修改前',
  browserRelayEnabled: true,
  browserBlockTrackers: true,
  cloudComputerRegion: 'us-west-2 (Oregon)',
  cloudComputerIdleSleep: '15 分钟后休眠',
  codingAutoRunTests: true,
  codingWorktreeDefault: false,
  hooksPreCommit: true,
  hooksPostTurn: false,
  connectedGitHub: true,
  connectedDrive: false,
  codexCloudEnv: 'node-22-mac-arm64',
}

const FONT_SIZE_MIN = 12
const FONT_SIZE_MAX = 16
const CONTRAST_MIN = 20
const CONTRAST_MAX = 90

const THEMES: readonly Theme[] = ['light', 'dark', 'system']
const ENTER_BEHAVIORS: readonly EnterBehavior[] = ['enter-send', 'enter-newline', 'always-enter-send']
const ENTER_NEWLINES: readonly Preferences['enterNewline'][] = ['meta-enter', 'always-meta-enter']
const SPEEDS: readonly Preferences['speed'][] = ['standard', 'fast']
const NOTIFICATION_TIMINGS: readonly NotificationTiming[] = ['focused', 'unfocused', 'always']
const RESPONSE_STYLES: readonly Preferences['responseStyle'][] = ['balanced', 'concise', 'detailed']
const MINI_CORNERS: readonly Preferences['miniCorner'][] = ['bottom-right', 'top-right', 'center']
const CONTROL_LEVELS: readonly Preferences['computerControlLevel'][] = ['ask', 'workspace-only', 'full']

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function pickOne<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value) ? (value as T) : fallback
}

function pickBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback
}

function pickString(value: unknown, fallback: string): string {
  return typeof value === 'string' ? value : fallback
}

function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback
  return Math.min(max, Math.max(min, value))
}

function pickPositiveNumber(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : fallback
}

function normalizeStringArray(value: unknown, fallback: readonly string[]): string[] {
  if (!Array.isArray(value)) return [...fallback]
  return value.filter((item): item is string => typeof item === 'string')
}

function normalizeNotificationChannels(
  value: unknown,
  fallback: Record<string, string>,
): Record<string, string> {
  const result: Record<string, string> = { ...fallback }
  if (!isRecord(value)) return result
  for (const [key, entry] of Object.entries(value)) {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') continue
    if (typeof entry === 'string') result[key] = entry
  }
  return result
}

function normalizeShortcutOverrides(value: unknown): ShortcutOverrides {
  if (!isRecord(value)) return {}
  const overrides: ShortcutOverrides = {}
  for (const [key, entry] of Object.entries(value)) {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') continue
    if (entry === null || typeof entry === 'string') {
      overrides[key as keyof ShortcutOverrides] = entry
    }
  }
  return overrides
}

function normalizeProfile(value: unknown, fallback: DemoProfile): DemoProfile {
  if (!isRecord(value)) return { ...fallback }
  return {
    name: pickString(value.name, fallback.name),
    username: pickString(value.username, fallback.username),
    email: pickString(value.email, fallback.email),
    builderName: pickString(value.builderName, fallback.builderName),
  }
}

/**
 * Normalizes untrusted persisted preference payloads into a complete, clamped Preferences object.
 */
export function normalizePreferences(raw: unknown): Preferences {
  const source = isRecord(raw) ? raw : {}

  return {
    theme: pickOne(source.theme, THEMES, defaultPreferences.theme),
    interfaceLanguage: pickString(source.interfaceLanguage, defaultPreferences.interfaceLanguage),
    dictationLanguage: pickString(source.dictationLanguage, defaultPreferences.dictationLanguage),
    loginAtStartup: pickBoolean(source.loginAtStartup, defaultPreferences.loginAtStartup),
    restoreLastWindow: pickBoolean(source.restoreLastWindow, defaultPreferences.restoreLastWindow),
    autoUpdate: pickBoolean(source.autoUpdate, defaultPreferences.autoUpdate),
    interfaceFontSize: clampNumber(source.interfaceFontSize, FONT_SIZE_MIN, FONT_SIZE_MAX, defaultPreferences.interfaceFontSize),
    contentFontSize: clampNumber(source.contentFontSize, FONT_SIZE_MIN, FONT_SIZE_MAX, defaultPreferences.contentFontSize),
    codeFontSize: clampNumber(source.codeFontSize, FONT_SIZE_MIN, FONT_SIZE_MAX, defaultPreferences.codeFontSize),
    interfaceFont: pickString(source.interfaceFont, defaultPreferences.interfaceFont),
    contentFont: pickString(source.contentFont, defaultPreferences.contentFont),
    codeFont: pickString(source.codeFont, defaultPreferences.codeFont),
    contrast: clampNumber(source.contrast, CONTRAST_MIN, CONTRAST_MAX, defaultPreferences.contrast),
    translucentSidebar: pickBoolean(source.translucentSidebar, defaultPreferences.translucentSidebar),
    smartPunctuation: pickBoolean(source.smartPunctuation, defaultPreferences.smartPunctuation),
    fullWidth: pickBoolean(source.fullWidth, defaultPreferences.fullWidth),
    diffColorMarks: pickBoolean(source.diffColorMarks, defaultPreferences.diffColorMarks),
    diffSignMarks: pickBoolean(source.diffSignMarks, defaultPreferences.diffSignMarks),
    pointerCursor: pickBoolean(source.pointerCursor, defaultPreferences.pointerCursor),
    spellCheck: pickBoolean(source.spellCheck, defaultPreferences.spellCheck),
    fontSmoothing: pickBoolean(source.fontSmoothing, defaultPreferences.fontSmoothing),
    enterBehavior: pickOne(source.enterBehavior, ENTER_BEHAVIORS, defaultPreferences.enterBehavior),
    enterNewline: pickOne(source.enterNewline, ENTER_NEWLINES, defaultPreferences.enterNewline),
    autoArchive: pickString(source.autoArchive, defaultPreferences.autoArchive),
    speed: pickOne(source.speed, SPEEDS, defaultPreferences.speed),
    closeWindowConfirm: pickString(source.closeWindowConfirm, defaultPreferences.closeWindowConfirm),
    defaultFileApp: pickString(source.defaultFileApp, defaultPreferences.defaultFileApp),
    showInMenuBar: pickBoolean(source.showInMenuBar, defaultPreferences.showInMenuBar),
    defaultFullView: pickBoolean(source.defaultFullView, defaultPreferences.defaultFullView),
    preventSleep: pickBoolean(source.preventSleep, defaultPreferences.preventSleep),
    pluginsEnabled: pickBoolean(source.pluginsEnabled, defaultPreferences.pluginsEnabled),
    updateWhenIdle: pickBoolean(source.updateWhenIdle, defaultPreferences.updateWhenIdle),
    promptSuggestions: pickBoolean(source.promptSuggestions, defaultPreferences.promptSuggestions),
    plainTextEditor: pickBoolean(source.plainTextEditor, defaultPreferences.plainTextEditor),
    showContextUsage: pickBoolean(source.showContextUsage, defaultPreferences.showContextUsage),
    notificationTiming: pickOne(source.notificationTiming, NOTIFICATION_TIMINGS, defaultPreferences.notificationTiming),
    permissionNotifications: pickBoolean(source.permissionNotifications, defaultPreferences.permissionNotifications),
    questionNotifications: pickBoolean(source.questionNotifications, defaultPreferences.questionNotifications),
    dotNotifications: pickBoolean(source.dotNotifications, defaultPreferences.dotNotifications),
    notificationSound: pickString(source.notificationSound, defaultPreferences.notificationSound),
    notificationChannels: normalizeNotificationChannels(source.notificationChannels, defaultPreferences.notificationChannels),
    confetti: pickBoolean(source.confetti, defaultPreferences.confetti),
    audioVisualization: pickBoolean(source.audioVisualization, defaultPreferences.audioVisualization),
    configScope: pickString(source.configScope, defaultPreferences.configScope),
    approvalPolicy: pickString(source.approvalPolicy, defaultPreferences.approvalPolicy),
    sandboxMode: pickString(source.sandboxMode, defaultPreferences.sandboxMode),
    webSearchMode: pickString(source.webSearchMode, defaultPreferences.webSearchMode),
    outputDetail: pickString(source.outputDetail, defaultPreferences.outputDetail),
    reasoningSummary: pickString(source.reasoningSummary, defaultPreferences.reasoningSummary),
    workspaceTools: pickBoolean(source.workspaceTools, defaultPreferences.workspaceTools),
    shortcutOverrides: normalizeShortcutOverrides(source.shortcutOverrides),
    profile: normalizeProfile(source.profile, defaultPreferences.profile),
    voiceEnabled: pickBoolean(source.voiceEnabled, defaultPreferences.voiceEnabled),
    voiceAutoSend: pickBoolean(source.voiceAutoSend, defaultPreferences.voiceAutoSend),
    customInstructions: pickString(source.customInstructions, defaultPreferences.customInstructions),
    responseStyle: pickOne(source.responseStyle, RESPONSE_STYLES, defaultPreferences.responseStyle),
    miniEnabled: pickBoolean(source.miniEnabled, defaultPreferences.miniEnabled),
    miniCorner: pickOne(source.miniCorner, MINI_CORNERS, defaultPreferences.miniCorner),
    parentalEnabled: pickBoolean(source.parentalEnabled, defaultPreferences.parentalEnabled),
    parentalDailyLimitMinutes: pickPositiveNumber(source.parentalDailyLimitMinutes, defaultPreferences.parentalDailyLimitMinutes),
    trustedContacts: normalizeStringArray(source.trustedContacts, defaultPreferences.trustedContacts),
    savePasswords: pickBoolean(source.savePasswords, defaultPreferences.savePasswords),
    computerControlLevel: pickOne(source.computerControlLevel, CONTROL_LEVELS, defaultPreferences.computerControlLevel),
    historyRetentionDays: pickPositiveNumber(source.historyRetentionDays, defaultPreferences.historyRetentionDays),
    autoSnapshotInterval: pickString(source.autoSnapshotInterval, defaultPreferences.autoSnapshotInterval),
    browserRelayEnabled: pickBoolean(source.browserRelayEnabled, defaultPreferences.browserRelayEnabled),
    browserBlockTrackers: pickBoolean(source.browserBlockTrackers, defaultPreferences.browserBlockTrackers),
    cloudComputerRegion: pickString(source.cloudComputerRegion, defaultPreferences.cloudComputerRegion),
    cloudComputerIdleSleep: pickString(source.cloudComputerIdleSleep, defaultPreferences.cloudComputerIdleSleep),
    codingAutoRunTests: pickBoolean(source.codingAutoRunTests, defaultPreferences.codingAutoRunTests),
    codingWorktreeDefault: pickBoolean(source.codingWorktreeDefault, defaultPreferences.codingWorktreeDefault),
    hooksPreCommit: pickBoolean(source.hooksPreCommit, defaultPreferences.hooksPreCommit),
    hooksPostTurn: pickBoolean(source.hooksPostTurn, defaultPreferences.hooksPostTurn),
    connectedGitHub: pickBoolean(source.connectedGitHub, defaultPreferences.connectedGitHub),
    connectedDrive: pickBoolean(source.connectedDrive, defaultPreferences.connectedDrive),
    codexCloudEnv: pickString(source.codexCloudEnv, defaultPreferences.codexCloudEnv),
  }
}
