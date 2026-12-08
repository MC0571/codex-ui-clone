import type { EntryId } from '../components/EntrySidebar'
import type { RailSection } from './data'

export const RAIL_ENTRY_MAP: Partial<Record<RailSection, EntryId>> = {
  chats: 'library',
  tasks: 'tasks',
  skills: 'plugins',
  review: 'code-review',
  health: 'health',
  people: 'plugins',
  connectors: 'code-review',
  apps: 'sites',
  safety: 'health',
}

export const MORE_ACTION_PROMPTS: Record<string, string> = {
  gpts: '帮我列出工作区推荐的编程与写作 GPT 助手，并按场景分类。',
  'finance-market': '帮我整理今天关注的市场观察列表与关键财报日历摘要。',
  'finance-budget': '帮我核对本月的云服务、API 与算力预算消耗情况。',
  maps: '帮我规划一条包含咖啡馆与安静办公点的城市路线，并给出时间估算。',
  developers: '对照 OpenAI Developers Responses API 最佳实践检查当前调用方式。',
  security: '对当前工作区的权限配置、沙盒策略与敏感文件访问做一次安全核查。',
}
