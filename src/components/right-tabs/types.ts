import {
  FileText,
  GitCompareArrows,
  Globe,
  MessageSquarePlus,
  Presentation,
  SquareTerminal,
} from 'lucide-react'
import type { PageDraft, SlideDeck } from '../WorkspaceArtifacts'
import type { DiffLayout } from '../WorkspaceDiff'
import type { WorkspaceMatch } from '../../lib/workspace-search'

export interface RightTabsControllerInput {
  open: boolean
  expanded: boolean
  onClose: () => void
  onToggleExpanded: () => void
  onAction: (message: string) => void
}

export type TabContent =
  | { kind: 'new' | 'picker'; query: string }
  | { kind: 'file'; path: string; source: boolean; match?: WorkspaceMatch; showChanges?: boolean; diffLayout?: DiffLayout }
  | { kind: 'changes'; path: string; diffLayout: DiffLayout }
  | { kind: 'terminal'; title: string; command: string; output: string[] }
  | { kind: 'page'; draft: PageDraft }
  | { kind: 'slides'; deck: SlideDeck }
  | { kind: 'side-chat'; input: string; messages: { role: 'user' | 'assistant'; text: string }[] }
  | { kind: 'subagent'; name: string; role: string; duration: string; summary: string }
  | { kind: 'url'; url: string; title: string }

export const launcherTools = [
  { id: 'file', label: '文件', icon: FileText },
  { id: 'terminal', label: '终端', icon: SquareTerminal },
  { id: 'side-chat', label: '旁注对话', icon: MessageSquarePlus },
  { id: 'url', label: '网页预览', icon: Globe },
  { id: 'page', label: '页面', icon: FileText },
  { id: 'slides', label: '幻灯片', icon: Presentation },
  { id: 'changes', label: '变更', icon: GitCompareArrows },
] as const

export type LauncherTool = (typeof launcherTools)[number]['id']

export type WorkspaceTab = TabContent & { id: number }

export interface TabState {
  tabs: WorkspaceTab[]
  activeId: number
}

export const treeItems = [
  { name: 'docs', folder: true },
  { name: 'packages', folder: true },
  { name: 'scripts', folder: true },
  { name: 'src', folder: true },
  { name: 'tests', folder: true },
  { name: '.git', folder: true },
  { name: '.github', folder: true },
  { name: '.gitignore', folder: false },
  { name: 'pyproject.toml', folder: false },
  { name: 'README.md', folder: false },
  { name: 'VISION.md', folder: false },
]

export const treeChildren: Record<string, string[]> = {
  docs: ['docs/WORKSPACE.md', 'docs/CHECKLIST.md'],
  src: ['src/main.ts', 'src/theme.css'],
}

export const filePaths = [
  ...treeItems.filter((item) => !item.folder).map((item) => item.name),
  ...Object.values(treeChildren).flat(),
]

export function fileName(path: string) {
  return path.slice(path.lastIndexOf('/') + 1)
}

export function tabLabel(tab: WorkspaceTab) {
  switch (tab.kind) {
    case 'file': return fileName(tab.path)
    case 'changes': return '变更'
    case 'terminal': return tab.title
    case 'page': return tab.draft.title.trim() || '未命名页面'
    case 'slides': return tab.deck.title.trim() || '未命名幻灯片'
    case 'side-chat': return '旁注对话'
    case 'subagent': return tab.name
    case 'url': return tab.title
    case 'picker': return '打开文件'
    case 'new': return '新标签页'
  }
}

export function tabElementId(id: number) {
  return `file-workspace-tab-${id}`
}

export function terminalTab(id: number, title = '>_ Northstar'): WorkspaceTab {
  return { id, kind: 'terminal', title, command: '', output: [] }
}
