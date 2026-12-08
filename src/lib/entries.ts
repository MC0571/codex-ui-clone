export interface LibraryDoc {
  id: string
  title: string
  meta: string
  kind: 'doc' | 'sheet' | 'slide' | 'image' | 'page' | 'site'
  owner: string
  fileExt?: 'pdf' | 'docx' | 'xlsx' | 'pptx' | 'png'
  spaceId?: string
  spaceName?: string
  breadcrumb?: string[]
  url?: string
  favorite?: boolean
  sizeLabel?: string
  deletedAt?: string
  excerpt?: string
}

export interface LibrarySpaceCard {
  id: string
  title: string
  tag: string
  subtitle: string
  detail: string
  badge?: string
}

export interface LibrarySpaceColumn {
  id: string
  title: string
  cards: LibrarySpaceCard[]
}

export interface LibrarySpace {
  id: string
  title: string
  description: string
  boardTitle: string
  boardNote: string
  columns: LibrarySpaceColumn[]
}

export interface DriveFileItem {
  id: string
  title: string
  activityMeta: string
  section: 'recent' | 'mine' | 'shared'
  kind: 'sheet' | 'doc'
}

export const libraryTabs = ['推荐', '页面', '幻灯片', '电子表格', '图像', '站点'] as const

export const siteDocs: LibraryDoc[] = [
  {
    id: 'site1',
    title: '波形合成器 · 实时音频沙盒',
    meta: '3天前 · 已发布',
    kind: 'site',
    owner: '你',
    url: 'https://wave-synth.northstar.example/',
    excerpt: '交互式正弦/方波/锯齿波音频合成与实时频谱演示站点。',
  },
  {
    id: 'site2',
    title: '色板实验室 · 对比度校验',
    meta: '1周前 · 已发布',
    kind: 'site',
    owner: '你',
    url: 'https://palette-lab.northstar.example/',
    excerpt: '实时计算前景色与背景色 WCAG AA/AAA 对比度与灰阶层级。',
  },
  {
    id: 'site3',
    title: 'Markdown 排版预览器',
    meta: '2周前 · 草稿',
    kind: 'site',
    owner: '你',
    url: 'https://md-preview.northstar.example/',
    excerpt: '离线双向链接预览、代码高亮与目录大纲联动演示工具。',
  },
]

export const libraryDocs: LibraryDoc[] = [
  {
    id: 'd1',
    title: 'Northstar_索引引擎技术规格_v2.pdf',
    meta: '1小时前',
    kind: 'doc',
    fileExt: 'pdf',
    owner: '你',
    sizeLabel: '2.4 MB',
    excerpt: '定义分片指纹、倒排索引格式、增量重建策略与内存上限预算。',
  },
  {
    id: 'd2',
    title: '设计评审会议纪要',
    meta: '2小时前',
    kind: 'page',
    owner: '你',
    spaceId: 'space-demo',
    spaceName: '示例资料空间',
    breadcrumb: ['示例资料空间', '核心设计', '评审归档'],
    excerpt: '记录三栏桌面壳层交互对齐决议、间距基线与键盘焦点回归事项。',
  },
  {
    id: 'd3',
    title: '前端性能基线统计.xlsx',
    meta: '4小时前',
    kind: 'sheet',
    fileExt: 'xlsx',
    owner: '你',
    sizeLabel: '184 KB',
    excerpt: '汇总首屏渲染、分包体积、检索延迟 P95 与内存占用基线。',
  },
  {
    id: 'd-slide-1',
    title: 'Northstar 架构演进路线',
    meta: '4分钟前',
    kind: 'slide',
    fileExt: 'pptx',
    owner: '你',
    sizeLabel: '1.1 MB',
    excerpt: 'Q1–Q4 增量索引引擎、混合检索排序与静态发布管线规划汇报。',
  },
  {
    id: 'd-img-1',
    title: '增量索引吞吐量对比图',
    meta: '35分钟前',
    kind: 'image',
    fileExt: 'png',
    owner: '你',
    sizeLabel: '412 KB',
    excerpt: '对比全量扫描与局部指纹分片在 10k 文档库下的耗时曲线。',
  },
  {
    id: 'd4',
    title: '发布前核对清单_v2.docx',
    meta: '2天前',
    kind: 'doc',
    fileExt: 'docx',
    owner: '你',
    sizeLabel: '620 KB',
    excerpt: '涵盖构建产物校验、主题切换、离线缓存与跨平台兼容性检查项。',
  },
  {
    id: 'd5',
    title: '季度产品路线图_Q4.docx',
    meta: '4天前',
    kind: 'doc',
    fileExt: 'docx',
    owner: '你',
    sizeLabel: '890 KB',
    excerpt: '梳理 Q4 交付里程碑、工作区协同功能以及研发资源排期。',
  },
  {
    id: 'd6',
    title: '架构评审记录',
    meta: '1周前',
    kind: 'page',
    owner: '你',
    spaceId: 'space-demo',
    spaceName: '示例资料空间',
    breadcrumb: ['示例资料空间', '架构文档', '评审记录'],
    excerpt: '对比 Worker 线程解析与同步 AST 解析方案的性能与边界条件。',
  },
  {
    id: 'd7',
    title: 'Northstar 文档站',
    meta: '2周前',
    kind: 'page',
    owner: '你',
    spaceId: 'space-delivery',
    spaceName: '季度交付看板',
    breadcrumb: ['季度交付看板', '站点文档', '主站规划'],
    excerpt: '统一静态站点构建出口、全文搜索索引与多主题样式规范。',
  },
  {
    id: 'd8',
    title: '索引检索方案',
    meta: '2周前',
    kind: 'doc',
    fileExt: 'docx',
    owner: '你',
    spaceId: 'space-delivery',
    spaceName: '季度交付看板',
    excerpt: '结合 BM25 与前缀 Trie，实现 15ms 内返回本地标题与正文字段。',
  },
  {
    id: 'd9',
    title: '版本发布说明',
    meta: '2周前',
    kind: 'doc',
    fileExt: 'docx',
    owner: '你',
    spaceId: 'space-delivery',
    spaceName: '季度交付看板',
    excerpt: '归纳 v0.8.0 新增的增量索引器、Diff 视图和快捷键配置特性。',
  },
  {
    id: 'd10',
    title: '导航信息架构',
    meta: '2周前',
    kind: 'page',
    owner: '你',
    spaceId: 'space-demo',
    spaceName: '示例资料空间',
    breadcrumb: ['示例资料空间', '界面规范', '信息架构'],
    excerpt: '梳理侧边栏层级、顶部文件菜单及资料类型筛选的统一语义。',
  },
]

export const initialLibrarySpaces: LibrarySpace[] = [
  {
    id: 'space-demo',
    title: '示例资料空间',
    description: '这个空间集中整理 Northstar 的核心设计文档、原型规格、界面评审与验证清单，按研发阶段持续追踪每项交付。',
    boardTitle: '研发推进看板',
    boardNote: '同一需求可拆分为设计、实现与验收三个卡片；左侧边栏支持一键新建页面或跳转对应文档。',
    columns: [
      {
        id: 'backlog',
        title: '待评估',
        cards: [
          {
            id: 'card-1',
            title: 'AST 增量解析器 v2',
            tag: '引擎',
            subtitle: '块级锚点签名',
            detail: '按段落哈希局部重算引用图谱，目标将大型仓库刷新耗时控制在 80ms 内。',
            badge: '本周新增',
          },
          {
            id: 'card-2',
            title: '多标签分栏快捷键',
            tag: '交互',
            subtitle: '焦点环流控制',
            detail: '支持左右分栏间快速切换焦点，保持模态与弹层 ESC 回退一致。',
          },
          {
            id: 'card-3',
            title: '离线导出静态 PDF',
            tag: '导出',
            subtitle: '分页与页眉模板',
            detail: '补齐目录书签和双栏表格换行处理，避免跨页截断。',
          },
        ],
      },
      {
        id: 'design',
        title: '方案设计',
        cards: [
          {
            id: 'card-4',
            title: '资料详情顶栏工作区',
            tag: '界面',
            subtitle: '文档 / 幻灯片 / 表格工具',
            detail: '按内容类型动态渲染文件菜单、缩放选择器、分享与右侧标签切换入口。',
          },
          {
            id: 'card-5',
            title: '双向引用断链提示',
            tag: '检索',
            subtitle: '行内标注与跳链修复',
            detail: '检测到目标标题重命名时在侧栏提示一键更新所有关联文档。',
          },
        ],
      },
      {
        id: 'progress',
        title: '开发中',
        cards: [
          {
            id: 'card-6',
            title: '网格缩略图实时生成',
            tag: '渲染',
            subtitle: '按文档正文抽取预览',
            detail: '已接入页面正文、表格单元格与 SVG 图表缩略图，对齐四列排版规范。',
            badge: '重点',
          },
          {
            id: 'card-7',
            title: '列表批量选择与操作',
            tag: '交互',
            subtitle: '悬停勾选框与底部操作条',
            detail: '完成多选发起对话、批量导出以及移入回收站流程。',
          },
        ],
      },
      {
        id: 'release',
        title: '待发布',
        cards: [
          {
            id: 'card-8',
            title: '亮暗双主题对比度校准',
            tag: '样式',
            subtitle: '中性灰度令牌收敛',
            detail: '已通过全部组件视觉检查，等待合入本周发布候选版本。',
          },
        ],
      },
    ],
  },
  {
    id: 'space-delivery',
    title: '季度交付看板',
    description: '汇总 Q4 各个里程碑文档、性能基准报表、发布说明和站点预览链接，确保按周核对验收状态。',
    boardTitle: '季度里程碑矩阵',
    boardNote: '按文档站、CLI 打包与跨平台适配三个工作流跟踪上线门禁条件。',
    columns: [
      {
        id: 'q-plan',
        title: '计划中',
        cards: [
          {
            id: 'q-1',
            title: 'Northstar CLI v0.9',
            tag: 'CLI',
            subtitle: '增量缓存命令',
            detail: '新增 `--check-links` 与 JSON 报告输出，便于 CI 门禁集成。',
          },
        ],
      },
      {
        id: 'q-review',
        title: '评审中',
        cards: [
          {
            id: 'q-2',
            title: '前端性能基线复核',
            tag: '性能',
            subtitle: '包体积与首屏指标',
            detail: '核心入口 Chunk 控制在 200 KB 以内，列表滚动保持 60fps。',
            badge: '已更新',
          },
        ],
      },
      {
        id: 'q-qa',
        title: '验证中',
        cards: [
          {
            id: 'q-3',
            title: '静态站点暗色主题',
            tag: '站点',
            subtitle: '浏览器预览沙盒',
            detail: '覆盖 1440×900 与 1866×1050 两种视口下的响应式折叠检验。',
          },
        ],
      },
      {
        id: 'q-done',
        title: '已就绪',
        cards: [
          {
            id: 'q-4',
            title: '发布核对清单 v2',
            tag: '文档',
            subtitle: '全流程上线检查',
            detail: '全部 18 项检查通过，已锁定本周五窗口发布。',
          },
        ],
      },
    ],
  },
]

export const driveDocs: DriveFileItem[] = [
  { id: 'gd-1', title: 'Northstar 季度架构台账', activityMeta: '2 天前打开', section: 'recent', kind: 'sheet' },
  { id: 'gd-2', title: '前端组件性能追踪表.xlsx', activityMeta: '6 天前由你修改', section: 'mine', kind: 'sheet' },
  { id: 'gd-3', title: '文档系统信息架构评审.docx', activityMeta: '1 周前共享', section: 'shared', kind: 'doc' },
]

export const initialTrashedDocs: LibraryDoc[] = [
  {
    id: 'trash-1',
    title: '旧版索引迁移脚本_backup.md',
    meta: '2周前',
    kind: 'page',
    owner: '你',
    sizeLabel: '12.4 KB',
    deletedAt: '11月28日',
    excerpt: '已废弃的一次性迁移说明草稿。',
  },
  {
    id: 'trash-2',
    title: '季度排期草稿.xlsx',
    meta: '3周前',
    kind: 'sheet',
    fileExt: 'xlsx',
    owner: '你',
    sizeLabel: '48.2 KB',
    deletedAt: '11月24日',
    excerpt: '旧版预算与排期拆分估算表。',
  },
  {
    id: 'trash-3',
    title: '未命名页面',
    meta: '3周前',
    kind: 'page',
    owner: '你',
    sizeLabel: '-',
    deletedAt: '11月20日',
    excerpt: '空白测试草稿页。',
  },
]

export const libraryShortcuts = initialLibrarySpaces.map((space) => ({
  id: space.id,
  title: space.title,
  meta: '',
}))

export const libraryRecent = [
  'Northstar_索引引擎技术规格_v2.pdf',
  '设计评审会议纪要',
  '前端性能基线统计.xlsx',
  'Northstar 架构演进路线',
  '增量索引吞吐量对比图',
]

export const libraryRecentAll = [
  ...libraryRecent,
  '发布前核对清单_v2.docx',
  '季度产品路线图_Q4.docx',
  '架构评审记录',
  'Northstar 文档站',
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
