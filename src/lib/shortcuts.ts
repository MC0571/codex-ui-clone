export const shortcuts = [
  { id: 'new-chat', label: '新聊天', description: '回到新聊天输入区', category: '聊天', defaultKey: 'Mod+N' },
  { id: 'search', label: '搜索聊天', description: '在当前工作区搜索会话', category: '聊天', defaultKey: 'Mod+F' },
  { id: 'command-menu', label: '打开命令菜单', description: '搜索并执行此网页中的命令', category: '导航', defaultKey: 'Mod+K' },
  { id: 'sidebar', label: '显示或隐藏左侧栏', description: '显示或隐藏左侧导航', category: '导航', defaultKey: 'Mod+B' },
  { id: 'back', label: '返回', description: '返回上一条定时任务或拉取请求', category: '导航', defaultKey: 'Mod+[' },
  { id: 'forward', label: '前进', description: '前进到下一条定时任务或拉取请求', category: '导航', defaultKey: 'Mod+]' },
  { id: 'file-workspace', label: '显示或隐藏标签页', description: '在聊天中打开或关闭右侧文件工作区', category: '编程', defaultKey: 'Mod+Alt+B' },
  { id: 'full-view', label: '完整视图', description: '在聊天中打开完整文件工作区或恢复分屏', category: '编程', defaultKey: 'Mod+Shift+F' },
  { id: 'changes', label: '打开变更标签页', description: '查看示例工作区的文件差异', category: '编程', defaultKey: 'Control+Shift+G' },
  { id: 'summary', label: '切换摘要面板', description: '显示或隐藏会话摘要', category: '导航', defaultKey: 'Mod+Shift+S' },
  { id: 'settings', label: '打开设置', description: '打开应用设置', category: '其他', defaultKey: 'Mod+,' },
  { id: 'shortcuts', label: '打开快捷键设置', description: '直接进入键盘快捷键分类', category: '其他', defaultKey: 'Mod+/' },
] as const

type Shortcut = (typeof shortcuts)[number]
export type ShortcutId = Shortcut['id']
export type ShortcutOverrides = Partial<Record<ShortcutId, string | null>>

const codeKeys: Record<string, string> = {
  Backquote: '`',
  Backslash: '\\',
  BracketLeft: '[',
  BracketRight: ']',
  Comma: ',',
  Equal: '=',
  Minus: '-',
  Period: '.',
  Quote: "'",
  Semicolon: ';',
  Slash: '/',
  Space: 'Space',
}

const displayKeys: Record<string, string> = {
  Alt: '⌥',
  Control: 'Ctrl',
  Meta: '⌘',
  Shift: '⇧',
  ArrowDown: '↓',
  ArrowLeft: '←',
  ArrowRight: '→',
  ArrowUp: '↑',
}

export function readShortcutKey(event: KeyboardEvent) {
  if (event.defaultPrevented || event.isComposing || event.repeat || event.getModifierState('AltGraph')) return null
  if (!event.metaKey && !event.ctrlKey) return null

  // Option and Shift can change the printed character even when the same key is pressed.
  const letterOrDigit = event.code.match(/^(?:Key([A-Z])|Digit([0-9]))$/)
  const key = letterOrDigit?.[1] ?? letterOrDigit?.[2] ?? codeKeys[event.code] ?? event.key.toUpperCase()
  const namedKey = ['ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'End', 'Home', 'PageDown', 'PageUp', 'Space'].includes(event.key)
  if (!namedKey && key !== 'Space' && !/^(?:[A-Z0-9`\\[\],=.';/-]|F(?:[1-9]|1[0-2]))$/.test(key)) return null

  const parts: string[] = []
  if (event.metaKey) parts.push('Meta')
  if (event.ctrlKey) parts.push('Control')
  if (event.altKey) parts.push('Alt')
  if (event.shiftKey) parts.push('Shift')
  parts.push(namedKey ? event.key : key)
  return parts.join('+')
}

function expandShortcut(key: string) {
  return key.startsWith('Mod+') ? [`Meta${key.slice(3)}`, `Control${key.slice(3)}`] : [key]
}

export function sameShortcut(first: string | null, second: string | null) {
  if (!first || !second) return false
  const secondKeys = expandShortcut(second)
  return expandShortcut(first).some((key) => secondKeys.includes(key))
}

export function getShortcutKey(shortcut: Shortcut, overrides: ShortcutOverrides) {
  const override = overrides[shortcut.id]
  if (override === null || typeof override === 'string') return override
  return shortcut.defaultKey
}

export function shortcutHint(id: ShortcutId, overrides: ShortcutOverrides) {
  const shortcut = shortcuts.find((item) => item.id === id)
  const key = shortcut && getShortcutKey(shortcut, overrides)
  return key ? formatShortcut(key) : undefined
}

export function formatShortcut(key: string) {
  const mac = /mac/i.test(navigator.platform)
  return key.split('+').map((part) => part === 'Mod' ? (mac ? '⌘' : 'Ctrl') : displayKeys[part] ?? part).join(' + ')
}
