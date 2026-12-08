export interface LibraryDoc {
  id: string
  title: string
  meta: string
  kind: 'doc' | 'sheet' | 'slide' | 'image' | 'page' | 'site'
  owner: string
}

export const libraryTabs = ['推荐', '页面', '幻灯片', '电子表格', '图像', '站点'] as const

export const siteDocs: LibraryDoc[] = [
  { id: 'site1', title: '波形合成器 · 实时音频沙盒', meta: '3天前 · 已发布', kind: 'site', owner: '你' },
  { id: 'site2', title: '色板实验室 · 对比度校验', meta: '1周前 · 已发布', kind: 'site', owner: '你' },
  { id: 'site3', title: 'Markdown 排版预览器', meta: '2周前 · 草稿', kind: 'site', owner: '你' },
]

export const libraryDocs: LibraryDoc[] = [
  { id: 'd1', title: '季度产品路线图_Q4.docx', meta: '9小时前', kind: 'doc', owner: '你' },
  { id: 'd2', title: '设计评审会议纪要', meta: '2天前', kind: 'page', owner: '你' },
  { id: 'd3', title: '前端性能基线统计.xlsx', meta: '4天前', kind: 'sheet', owner: '你' },
  { id: 'd4', title: '发布前核对清单_v2.docx', meta: '4天前', kind: 'doc', owner: '你' },
  { id: 'd5', title: '组件库视觉规范.docx', meta: '4天前', kind: 'doc', owner: '你' },
  { id: 'd6', title: '架构评审记录', meta: '1周前', kind: 'page', owner: '你' },
  { id: 'd7', title: 'Northstar 文档站', meta: '核心模块 · 2周前', kind: 'doc', owner: '你' },
  { id: 'd8', title: '索引检索方案', meta: '核心模块 · 2周前', kind: 'doc', owner: '你' },
  { id: 'd9', title: '版本发布说明', meta: '核心模块 · 2周前', kind: 'doc', owner: '你' },
  { id: 'd10', title: '导航信息架构', meta: '核心模块 · 2周前', kind: 'doc', owner: '你' },
  { id: 'd11', title: '构建缓存优化', meta: '核心模块 · 2周前', kind: 'doc', owner: '你' },
  { id: 'd12', title: '离线同步指标', meta: '核心模块 · 2周前', kind: 'doc', owner: '你' },
]

export const libraryShortcuts = [
  { id: 's1', title: '示例资料空间', meta: '' },
  { id: 's2', title: '季度交付看板', meta: '' },
]

export const libraryRecent = [
  '设计评审会议纪要',
  '季度产品路线图_Q4.docx',
  'Northstar 文档站',
  '前端性能基线统计.xlsx',
  '发布前核对清单_v2.docx',
]

export const libraryRecentAll = [
  ...libraryRecent,
  '版本发布说明',
  '导航信息架构',
  '构建缓存优化',
  '离线同步指标',
]

export type TaskStatus = 'active' | 'paused' | 'done'

export type TaskSchedule =
  | { frequency: 'daily' | 'weekdays'; time: string }
  | { frequency: 'weekly'; time: string; weekday: string }
  | { frequency: 'custom'; rule: string }

export interface TaskDraft {
  title: string
  instructions: string
  schedule: TaskSchedule
}

export interface TaskItem extends TaskDraft {
  id: string
  status: TaskStatus
}

function sampleTask(id: string, title: string, schedule: TaskSchedule, status: TaskStatus = 'active', instructions = title): TaskItem {
  return { id, title, schedule, status, instructions }
}

export const taskItems = [
  sampleTask('t1', '每日同步依赖安全公告', { frequency: 'daily', time: '09:00' }, 'active', '检查示例仓库依赖包的安全更新并整理概要。'),
  sampleTask('t2', '自动清理构建缓存与磁盘巡检', { frequency: 'daily', time: '09:00' }),
  sampleTask('t3', '测试环境健康心跳检查', { frequency: 'custom', rule: '每 10 分钟' }),
  sampleTask('t4', '前端生态周报摘录', { frequency: 'daily', time: '15:00' }),
  sampleTask('t5', '每日构建摘要邮件', { frequency: 'daily', time: '17:00' }),
  sampleTask('t6', '跟踪核心依赖上游发布', { frequency: 'weekdays', time: '09:00' }),
  sampleTask('t7', '检查文档站外链有效性', { frequency: 'weekdays', time: '10:00' }),
  sampleTask('t8', '每周测试覆盖率复盘', { frequency: 'weekly', weekday: '星期一', time: '09:00' }),
  sampleTask('t9', '跟踪设计令牌更新记录', { frequency: 'weekdays', time: '09:00' }),
  sampleTask('t10', '核对季度版本发布窗口', { frequency: 'custom', rule: '12月15日 10:30' }),
  sampleTask('t11', '核对 Beta 回归测试清单', { frequency: 'custom', rule: '11月28日 08:30' }, 'done'),
  sampleTask('t12', '核对移动端适配验收节点', { frequency: 'custom', rule: '12月5日 08:00' }, 'done'),
  sampleTask('t13', '更新下月版本发布日历', { frequency: 'custom', rule: '12月4日 07:30' }, 'done'),
  sampleTask('t14', '整理团队周会纪要', { frequency: 'weekly', weekday: '星期五', time: '16:00' }, 'paused', '把本周会议信息整理成简短纪要。'),
]

export const taskSuggestions: readonly { icon: string; title: string; description: string; schedule?: TaskSchedule }[] = [
  { icon: '🛡️', title: '依赖漏洞更新提醒', description: '发现工作区直接依赖存在高危安全更新时提醒我，并整理升级兼容范围' },
  { icon: '🔍', title: 'PR 评审超时提醒', description: '当待我审阅的拉取请求超过两天未处理时提醒我，并汇总改动文件' },
  { icon: '⏱️', title: 'CI 构建耗时监测', description: '发现主分支构建耗时明显上升或失败率波动时通知我，并分析瓶颈步骤' },
  { icon: '📖', title: '寻找周末读物', description: '每周六给我发送一篇值得一读的文章。', schedule: { frequency: 'weekly', weekday: '星期六', time: '09:00' } },
  { icon: '🔔', title: '价格提醒', description: '每天查看我关注的商品价格，并在降价时提醒我。' },
  { icon: '🎵', title: '查找音乐演出', description: '每周帮我查找符合我喜好的新音乐演出。', schedule: { frequency: 'weekly', weekday: '星期一', time: '09:00' } },
  { icon: '🎉', title: '帮我安排周末', description: '每周四给我推荐本地周末活动。', schedule: { frequency: 'weekly', weekday: '星期四', time: '09:00' } },
] as const

export interface PluginItem {
  id: string
  name: string
  description: string
  category: 'hot' | 'new' | 'small' | 'more'
  color: string
  letter: string
  installed?: boolean
}

export const pluginItems: PluginItem[] = [
  { id: 'gmail', name: 'Gmail', description: 'Read and manage Gmail', category: 'hot', color: '#ea4335', letter: 'M', installed: true },
  { id: 'gdrive', name: 'Google Drive', description: 'Drive, Docs, Sheets or Slides', category: 'hot', color: '#4285f4', letter: '▲' },
  { id: 'gcal', name: 'Google Calendar', description: 'Manage Google Calendar events', category: 'hot', color: '#4285f4', letter: '31' },
  { id: 'github', name: 'GitHub', description: 'Triage PRs, issues, CI, and publish flows', category: 'hot', color: '#24292f', letter: '◉' },
  { id: 'ical', name: 'iCloud Calendar', description: 'Read and manage iCloud events', category: 'hot', color: '#f5f5f5', letter: '1' },
  { id: 'outlook', name: 'Outlook Email', description: 'Triage Outlook inboxes', category: 'hot', color: '#0f6cbd', letter: 'O' },
  { id: 'doordash', name: 'DoorDash', description: 'Food ordering at your fingertips', category: 'new', color: '#ff3008', letter: 'D' },
  { id: 'instacart', name: 'Instacart', description: 'Groceries and more delivered', category: 'new', color: '#43b02a', letter: '🥕' },
  { id: 'shop', name: 'Shop', description: 'Shop millions of stores', category: 'new', color: '#5a31f4', letter: 'S' },
  { id: 'bestbuy', name: 'Best Buy', description: 'Discovery & suggestions', category: 'new', color: '#0046be', letter: 'BB' },
  { id: 'capcut', name: 'CapCut', description: 'Create and edit videos', category: 'new', color: '#000000', letter: 'Z' },
  { id: 'eight', name: 'Eight Sleep', description: 'Your sleep, Pod and alarms', category: 'new', color: '#000000', letter: '8' },
  { id: 'dropbox', name: 'Dropbox', description: 'Find, create, and take action', category: 'small', color: '#0061ff', letter: '◆' },
  { id: 'quickbooks', name: 'Intuit QuickBooks', description: 'Accounting, Payments & Payroll', category: 'small', color: '#2ca01c', letter: 'qb' },
  { id: 'hubspot', name: 'HubSpot', description: 'Insights to action in HubSpot', category: 'small', color: '#ff7a59', letter: 'H' },
  { id: 'stripe', name: 'Stripe', description: 'Accept payments, grow revenue.', category: 'small', color: '#635bff', letter: 'S' },
]

export const installedPlugins = [
  'CodeGuard', 'Build macOS Apps', 'Cloud Environment', 'Context7', 'Creative Production',
  'Deepwiki', 'Finances', 'GitHub', 'Gmail', 'Google Drive', 'Health', 'MotionStudio',
  'NoteGraph', 'OpenAI Developers', 'PageProbe', 'Product Design', 'Record & Replay', 'DeployBox', 'BrowserBridge',
]

export const moreMenuItems = [
  { label: '项目', icon: 'folder' },
  { label: '图像', icon: 'image' },
  { label: '健康', icon: 'heart' },
  { label: '财务', icon: 'wallet', submenu: true },
  { label: '站点', icon: 'grid', submenu: true },
  { label: '地图', icon: 'map' },
  { label: 'GPT', icon: 'sparkles' },
  { label: '代码审查', icon: 'workflow', submenu: true },
  { label: 'OpenAI Developers', icon: 'code' },
] as const

export const healthCards = [
  { icon: '📕', title: '健康史', description: '总结我的健康史。' },
  { icon: '🧪', title: '代谢健康', description: '有哪些能长期坚持的方法，可以改善我的代谢健康？' },
  { icon: '🩺', title: '预防保健', description: '我可能该接受哪些预防性保健服务了？' },
]
