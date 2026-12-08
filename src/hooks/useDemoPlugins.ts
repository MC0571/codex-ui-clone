import { useRef, useState } from 'react'
import { installedPlugins, pluginItems, type PluginItem } from '../lib/entries'
import { useTransientFlag } from './useSafeTimeout'

export type PluginTab = '公开' | '个人'
export type CustomizationSection = 'plugins' | 'skills'
export type AddKind = 'create' | 'market' | 'upload' | 'mcp'

const SIDEBAR_DESCRIPTIONS: Record<string, string> = {
  CodeGuard: 'Linting rules and static cleanliness checks for coding agents.',
  'Build macOS Apps': 'Build, sign, and test native macOS applications.',
  'Cloud Environment': 'Inspect and manage Codex cloud sandbox environments.',
  Context7: 'Fetch up-to-date library docs and code examples.',
  'Creative Production': 'Generate, edit, and compose rich visual assets.',
  Deepwiki: 'Explore repository architecture and symbol documentation.',
  Finances: 'Track budgets, cloud spend, and market summaries.',
  Health: 'Query Apple Health activity and wellness insights.',
  MotionStudio: 'Create and render programmatic motion sequences.',
  NoteGraph: 'Synthesize sources, briefs, and structured study guides.',
  'OpenAI Developers': 'Search OpenAI API docs, SDK patterns, and guides.',
  PageProbe: 'Automate browser inspection and UI verification tasks.',
  'Product Design': 'Audit design systems, spacing, and visual hierarchy.',
  'Record & Replay': 'Capture terminal/UI sessions and replay steps.',
  DeployBox: 'Deploy web apps and preview branches rapidly.',
  BrowserBridge: 'Connect browser tabs and web tools through a local bridge.',
}

const sidebarExamples: PluginItem[] = installedPlugins
  .filter((name) => !pluginItems.some((item) => item.name === name))
  .map((name, index) => ({
    id: `sidebar-plugin-${index}`,
    name,
    description: SIDEBAR_DESCRIPTIONS[name] ?? '已安装的扩展插件。',
    category: 'more',
    color: '#4c6180',
    letter: name.slice(0, 1).toUpperCase(),
    installed: true,
  }))

const personalExamples: PluginItem[] = [
  { id: 'personal-briefs', name: '资料简报', description: '梳理资料中的主要观点并整理成简报。', category: 'more', color: '#4c6180', letter: '简' },
  { id: 'personal-devspace', name: 'devspace', description: 'Local workspace environment and repository helpers.', category: 'more', color: '#6366f1', letter: 'D' },
]

/**
 * Manages the demo plugins workspace state, installed plugins, custom marketplaces, and refresh timer.
 */
export function useDemoPlugins() {
  const [section, setSection] = useState<CustomizationSection>('plugins')
  const [personalItems, setPersonalItems] = useState(personalExamples)
  const [installed, setInstalled] = useState<string[]>(() => [...pluginItems, ...sidebarExamples]
    .filter((item) => item.installed || installedPlugins.includes(item.name)).map((item) => item.id))
  const nextPersonalId = useRef(1)
  const [tab, setTab] = useState<PluginTab>('公开')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<PluginItem | null>(null)
  const [addMenu, setAddMenu] = useState(false)
  const [addKind, setAddKind] = useState<AddKind | null>(null)
  const [enabled, setEnabled] = useState<Record<string, boolean>>({})
  const [refreshing, refresh] = useTransientFlag(850)
  const [marketplaces, setMarketplaces] = useState<string[]>(['Official Codex Registry'])
  const [activeCategory, setActiveCategory] = useState<string | null>(null)

  function setInstall(id: string, value: boolean) {
    setInstalled((current) => value ? (current.includes(id) ? current : [...current, id]) : current.filter((item) => item !== id))
  }

  function createPersonalPlugin(name: string, description = '本次会话创建的演示插件。') {
    const id = `personal-${nextPersonalId.current++}`
    const plugin: PluginItem = {
      id, name, description, category: 'more', color: '#4c6180', letter: name.slice(0, 1).toUpperCase(),
    }
    setPersonalItems((current) => [plugin, ...current])
    setInstalled((current) => [...current, id])
    setTab('个人')
    setQuery('')
  }

  function addMarketplace(name: string) {
    setMarketplaces((prev) => (prev.includes(name) ? prev : [...prev, name]))
    createPersonalPlugin(`${name} 索引源`, `已关联插件市场：${name}`)
  }

  const installedItems = [...pluginItems, ...personalItems, ...sidebarExamples]
    .filter((item) => installed.includes(item.id))
    .sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }))

  return {
    section, installed, installedItems, personalItems, tab, query, selected, addMenu, addKind, enabled, refreshing,
    marketplaces, activeCategory, setActiveCategory,
    setSection, setTab, setQuery, setSelected, setAddMenu, setAddKind, setInstall, createPersonalPlugin, addMarketplace,
    setEnabled: (id: string, value: boolean) => setEnabled((current) => ({ ...current, [id]: value })),
    refresh,
  }
}

export type PluginWorkspace = ReturnType<typeof useDemoPlugins>
