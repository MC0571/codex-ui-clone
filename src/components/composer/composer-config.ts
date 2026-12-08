export interface ComposerAttachment {
  id: string
  name: string
  kind: 'file' | 'image' | 'ref'
  meta: string
}

export type ExecutionMode = 'local' | 'worktree' | 'cloud'
export type AccessLevel = 'full' | 'default' | 'readonly'
export type ReasoningEffort = 'max' | 'high' | 'medium' | 'low'

export interface ComposerSendPayload {
  text: string
  attachments: ComposerAttachment[]
  model: string
  effort: ReasoningEffort
  executionMode: ExecutionMode
  accessLevel: AccessLevel
}

export interface ComposerDraftSeed {
  id: number
  text: string
}

export const modelList = [
  { id: 'gpt-6.2-sol-max', label: 'GPT-6.2 Sol' },
  { id: 'gpt-6.2-astra', label: 'GPT-6.2 Astra' },
  { id: 'gpt-6.1-terra', label: 'GPT-6.1 Terra' },
  { id: 'gpt-6.1-sol', label: 'GPT-6.1 Sol' },
  { id: 'gpt-6-astra', label: 'GPT-6 Astra' },
  { id: 'gpt-6-luna', label: 'GPT-6 Luna' },
  { id: 'gpt-5.6-luna', label: 'GPT-5.6 Luna' },
]

export const effortSteps: { id: ReasoningEffort; label: string }[] = [
  { id: 'low', label: '低' },
  { id: 'medium', label: '中' },
  { id: 'high', label: '高' },
  { id: 'max', label: 'Max' },
]

export const executionList: { id: ExecutionMode; label: string; desc: string }[] = [
  { id: 'local', label: '此计算机', desc: '直接在当前本地项目目录运行' },
  { id: 'worktree', label: 'Git Worktree', desc: '为本次任务新建隔离分支副本' },
  { id: 'cloud', label: 'Codex 云端', desc: '在远端隔离容器异步执行' },
]

export const accessList: { id: AccessLevel; label: string; desc: string }[] = [
  { id: 'full', label: '完全访问', desc: '可读写工作区文件与运行终端命令' },
  { id: 'default', label: '默认审批', desc: '敏感写入或外部指令前弹出确认' },
  { id: 'readonly', label: '仅只读', desc: '仅分析代码与文件，不改动仓库' },
]

export const sampleDictations = [
  '请对比当前页面布局和原生桌面端截图，检查侧边栏与摘要卡位置是否一致。',
  '把右侧工作区的预览、源代码切换与模拟终端输出都连通起来。',
]
