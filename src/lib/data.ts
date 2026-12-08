export type Block =
  | { type: 'p'; text: string }
  | { type: 'ol'; items: string[] }
  | { type: 'code'; language: string; code: string }
  | { type: 'reasoning'; title: string; detail: string }
  | { type: 'files'; files: string[] }

export interface Message {
  id: string
  role: 'user' | 'assistant'
  blocks: Block[]
  time?: string
  pending?: boolean
  feedback?: 'up' | 'down' | null
  attachments?: string[]
}

export interface Thread {
  id: string
  title: string
  projectId?: string
  preview: string
  pinned?: boolean
  ephemeral?: boolean
  archived?: boolean
  unread?: boolean
  unreadCount?: number
  connection?: string
  kind?: 'folder' | 'chat' | 'cloud'
  category?: 'page' | 'slide' | 'sheet' | 'other'
  messages: Message[]
  updatedAt: string
}

export interface Project {
  id: string
  name: string
  threadIds: string[]
  sectionId?: string
}

export interface ProjectSection {
  id: string
  name: string
  defaultOpen?: boolean
  unreadDot?: boolean
}

export const initialProjectSections: ProjectSection[] = [
  { id: 'sec-tools', name: '工具链', defaultOpen: true },
  { id: 'sec-recent', name: '近期项目', defaultOpen: false },
  { id: 'sec-local', name: '本地服务', defaultOpen: false },
  { id: 'sec-release', name: '发布流水线', defaultOpen: false, unreadDot: true },
]

const longAnswer: Block[] = [
  {
    type: 'p',
    text: '离线索引不应该只是磁盘文件列表的简单镜像。它更像开发者在每次检索文档时需要依靠的最小上下文单元：这篇笔记定义了什么约束、引用了哪些前置规范、如果变更会波及哪些模块。只有把这三件事连起来，检索结果才真正可靠。',
  },
  {
    type: 'p',
    text: '我们之前把本地索引理解成「按文件名和标题建立的静态缓存」，这低估了增量构建在大型文档库里的作用。一个实用的索引节点应该同时记录三个维度：它属于哪个模块边界？它依赖哪些上游设计文档？最常见的断链场景出现在哪里？这三个维度决定了扫描器入库时应该抽取哪些元数据。',
  },
  {
    type: 'p',
    text: '比如，一位同事在重构配置校验脚本后提到：「静态检查都过了，但文档站里的交叉引用直到发布时才报错。」这时，索引结构不该只保存「引用失败」这个状态，而要记录它断点发生的那一跳：从哪个 Markdown 锚点出发、目标标题何时改名、同一目录下还有没有类似别名引用。几分钟后修改完标题，系统就能只重算受影响的局部子图。',
  },
  { type: 'p', text: '这会改变三个架构决定。' },
  {
    type: 'ol',
    items: [
      '增量优先于全量重建。一个索引分片只有先确定文件指纹和依赖边界，才值得写入本地快照。宁可维护轻量准确的局部图谱，也不要每次改动都全盘扫描上万行文本。',
      '实时预览与校验由具体编辑动作触发。当用户打开某篇文档、查看 diff 或搜索符号引用时，再局部解析抽象语法树并更新锚点索引。值得复用的校验结论沉淀在侧栏摘要，单次临时排查留在当前对话中。',
      '工作台首页优先承接当前的变更上下文。从「继续核对上次发布清单」「重跑刚才失败的链接检查」「浏览本分支修改的设计文档」进入，都比直接面对一棵庞大的原始目录树更贴近手头任务。完整文件树和源码视图依然保留快捷入口。',
    ],
  },
  {
    type: 'p',
    text: '还有一个区分很重要：文档目录里存在某个文件，与它的双向引用全部有效，是两件事。如果有团队约定、命名规范或导出模板，系统就可以据此提示「该模块尚缺少示例说明」，甚至在预览阶段主动标记过期段落。这样，工作台既能主动发现结构隐患，也能围绕当前打开的单个文件立即展开编辑。',
  },
  {
    type: 'p',
    text: '所以以后讨论「这个索引分片还缺什么属性」时，我会先问清：为了手头这项文档构建任务能安全发布，还缺什么校验信息？这个问题有答案，才有理由新增字段、拆分缓存表，或者导出成独立的静态清单。',
  },
]

const followUp: Block[] = [
  {
    type: 'p',
    text: '对。再想想右侧工作区的侧重点应该放在下一步做什么：讨论与方案收敛主要发生在 AI 对话里，推敲出的设计结论、配置片段和检查步骤应该沉淀为可复用的工作区资产；而本地文件系统与 Diff 面板，负责提供上下文与变更依据。',
  },
]

export const initialThreads: Thread[] = [
  {
    id: 'thread-sync-deps',
    title: '同步所有示例依赖镜像',
    preview: '把所有示例模块镜像同步到最新，并整理一份版本差异清单。',
    messages: [
      { id: 'pr1', role: 'user', blocks: [{ type: 'p', text: '同步所有示例依赖镜像。' }] },
      { id: 'pr2', role: 'assistant', blocks: [{ type: 'p', text: '已更新 12 个示例模块，其中 3 个包含上游修订。我把差异整理在更改面板里，方便逐个对照。' }] },
    ],
    updatedAt: '2 小时前',
  },
  {
    id: 'thread-cli-bench',
    title: '升级打包 CLI 并分析产物占用',
    preview: '升级 CLI 版本，然后对构建输出目录做一次体积分析。',
    messages: [
      { id: 'pm1', role: 'user', blocks: [{ type: 'p', text: '升级打包 CLI 并分析产物占用。' }] },
      { id: 'pm2', role: 'assistant', blocks: [{ type: 'p', text: 'CLI 已升级到最新版本，体积分析完成：本地缓存占用 1.8 GB，其中 1.2 GB 来自旧版构建产物，可以安全清理。' }] },
    ],
    updatedAt: '3 小时前',
  },
  {
    id: 'thread-docs-pipeline',
    title: '整理静态文档构建到站点发布流程',
    preview: '把 Markdown 仓库的解析步骤和发布脚本整理成标准流程。',
    messages: [
      { id: 'pz1', role: 'user', blocks: [{ type: 'p', text: '整理静态文档构建到站点发布流程。' }] },
      { id: 'pz2', role: 'assistant', blocks: [{ type: 'p', text: '已经整理出四个环节：目录探测、增量索引、页面编排、静态发布。每个环节都附了常用命令和失败时的回退方式。' }] },
    ],
    updatedAt: '昨天',
  },
  {
    id: 'thread-web-kit',
    title: 'web-kit',
    preview: '为常用前端演示组件建立一套可复用的模板与样式基线。',
    messages: [
      { id: 'ps1', role: 'user', blocks: [{ type: 'p', text: '整理 web-kit 的组件模板清单。' }] },
      { id: 'ps2', role: 'assistant', blocks: [{ type: 'p', text: '我把组件模板拆成了导航栏、弹窗、列表页和详情页四部分，并为每部分补了稳定的交互状态与键盘回退逻辑。' }] },
    ],
    updatedAt: '昨天',
  },
  {
    id: 'thread-prompt-lib',
    title: 'prompt-lib',
    preview: '梳理 prompt-lib 的目录结构和按需加载顺序。',
    messages: [
      { id: 'pk1', role: 'user', blocks: [{ type: 'p', text: '检查 prompt-lib 的目录和加载顺序。' }] },
      { id: 'pk2', role: 'assistant', blocks: [{ type: 'p', text: '目录结构没有问题。加载顺序上建议把公共片段放在最前，场景模板按需加载，避免启动时扫描全部目录。' }] },
    ],
    updatedAt: '昨天',
  },
  {
    id: 'thread-index-design',
    title: '离线索引与增量搜索设计',
    projectId: 'northstar',
    preview: 'Northstar 应该在仓库只有几篇草稿时，就已经能提供可靠的局部引用检索。',
    messages: [
      { id: 'm1', role: 'assistant', blocks: longAnswer },
      {
        id: 'm2',
        role: 'user',
        blocks: [
          {
            type: 'p',
            text: '所以方案推敲应该主要发生在 AI 对话里，对话产出的架构结论被沉淀下来，和工作区文件里提取的变更一起组成可复用的资产，这样理解对吗？',
          },
        ],
      },
      { id: 'm3', role: 'assistant', blocks: followUp },
    ],
    updatedAt: '刚刚',
  },
  {
    id: 'thread-runtime-eval',
    title: '评估 Northstar 的 Rust 解析内核选型',
    projectId: 'northstar',
    preview: '从维护成本、增量解析性能和跨平台分发三个方面评估内核方案。',
    messages: [
      {
        id: 'p1',
        role: 'user',
        blocks: [{ type: 'p', text: '评估 Northstar 的 Rust 解析内核选型，给出结论和迁移成本。' }],
      },
      {
        id: 'p2',
        role: 'assistant',
        blocks: [
          {
            type: 'p',
            text: '结论是保持 TypeScript 作为上层编排语言，把大体积 Markdown 的词法解析与图谱构建下沉到独立 worker。当前原型的重点在于快速迭代交互与索引规则，先定清边界能显著降低后期替换解析器的成本。',
          },
          {
            type: 'p',
            text: '迁移成本主要集中在三处：文件监听防抖、自定义锚点语法扩展以及现有的单元测试夹具。建议先把接口契约固化下来，再分阶段迁移计算热路径。',
          },
        ],
      },
    ],
    updatedAt: '今天',
  },
  {
    id: 'thread-ux-review',
    title: '梳理两轮界面迭代与工作台体验',
    projectId: 'northstar',
    preview: '对比两轮改动记录，找出工作台交互中反复出现的摩擦点。',
    messages: [
      {
        id: 'a1',
        role: 'user',
        blocks: [{ type: 'p', text: '梳理两轮界面迭代与工作台体验，重点看哪些操作被重复执行。' }],
      },
      {
        id: 'a2',
        role: 'assistant',
        blocks: [
          {
            type: 'p',
            text: '两轮迭代里最重复的动作是「定位文档 → 查看差异 → 回到对话」。目前这三个动作分散在不同标签页里，建议把最近改动文件和来源引用直接收进右侧摘要栏，保留一键跳转回源码的能力。',
          },
        ],
      },
    ],
    updatedAt: '今天',
  },
  {
    id: 'thread-dir-audit',
    title: '先核对仓库目录结构与模块命名，再按实际文件整理',
    projectId: 'northstar',
    preview: '先核对目录、命名和入口导出，再决定后续模块拆分方式。',
    messages: [
      {
        id: 'r1',
        role: 'user',
        blocks: [{ type: 'p', text: '检查仓库目录结构与模块命名规范。' }],
      },
      {
        id: 'r2',
        role: 'assistant',
        blocks: [{ type: 'p', text: '我会先检查仓库目录与模块导出约定，再根据实际文件整理一份依赖关系映射，避免在拆分时遗漏引用入口。' }],
      },
    ],
    updatedAt: '昨天',
  },
  {
    id: 'thread-layout-spec',
    title: '拆解三栏桌面工作台布局规范',
    projectId: 'northstar',
    preview: '从窗口框架、导航栏、内容区三个层级拆解桌面端布局。',
    messages: [
      {
        id: 'l1',
        role: 'user',
        blocks: [{ type: 'p', text: '拆解三栏桌面工作台布局规范。' }],
      },
      {
        id: 'l2',
        role: 'assistant',
        blocks: [
          {
            type: 'p',
            text: '桌面工作台采用三栏结构：最左侧是固定宽度的图标导航，中间是可折叠的会话列表，右侧是主内容面板。主面板内再按需展开摘要与多标签分栏，让正文内容保持舒适的阅读宽度。',
          },
        ],
      },
    ],
    updatedAt: '昨天',
  },
  {
    id: 'thread-scratchpad',
    title: 'scratchpad',
    preview: '一个用于记录零散灵感和界面实验的临时线程。',
    messages: [
      {
        id: 'd1',
        role: 'user',
        blocks: [{ type: 'p', text: '记录一下今天关于三栏交互细节的观察。' }],
      },
      {
        id: 'd2',
        role: 'assistant',
        blocks: [
          {
            type: 'p',
            text: '已记录。这个临时线程适合放置尚未成型的草稿与实验记录，有明确方案后再拆成独立的项目会话。',
          },
        ],
      },
    ],
    updatedAt: '昨天',
    ephemeral: true,
    unreadCount: 1,
    kind: 'chat',
    category: 'other',
  },
  {
    id: 'thread-mcp-spec',
    title: 'https://modelcontextprotocol.io/docs/concepts/tools',
    projectId: 'dot-config',
    preview: '整理标准工具调用协议文档与本地连接配置。',
    messages: [
      { id: 'cm1', role: 'user', blocks: [{ type: 'p', text: 'https://modelcontextprotocol.io/docs/concepts/tools' }] },
      { id: 'cm2', role: 'assistant', blocks: [{ type: 'p', text: '已抓取并整理协议文档、鉴权配置与常用工具 Schema 说明。' }] },
    ],
    updatedAt: '今天',
    kind: 'chat',
    category: 'other',
  },
  {
    id: 'thread-cli-path',
    title: '排查本地 CLI 未加入 PATH',
    projectId: 'dot-config',
    preview: '定位 zsh 登录 shell 环境变量加载顺序并修复 PATH。',
    messages: [
      { id: 'cp1', role: 'user', blocks: [{ type: 'p', text: '排查本地 CLI 未加入 PATH' }] },
      { id: 'cp2', role: 'assistant', blocks: [{ type: 'p', text: '已在 ~/.zprofile 中补全 CLI 可执行路径并在新会话验证命令可正常调用。' }] },
    ],
    updatedAt: '昨天',
    kind: 'chat',
    category: 'other',
  },
]

export const pinnedThreadIds = [
  'thread-sync-deps',
  'thread-cli-bench',
  'thread-docs-pipeline',
  'thread-web-kit',
  'thread-prompt-lib',
]

// Hydrate default pin/unread/kind metadata so sidebar renders match native desktop state.
for (const thread of initialThreads) {
  if (pinnedThreadIds.includes(thread.id)) {
    thread.pinned = true
    thread.kind = thread.id === 'thread-web-kit' || thread.id === 'thread-prompt-lib' ? 'folder' : 'chat'
  }
  if (thread.id === 'thread-cli-bench') thread.unread = true
  if (thread.id === 'thread-index-design') {
    thread.kind = 'folder'
    thread.category = 'page'
    thread.connection = 'Codex CLI'
  }
  if (thread.id === 'thread-runtime-eval') {
    thread.category = 'other'
    thread.connection = 'Local Workspace'
  }
  if (thread.id === 'thread-ux-review') {
    thread.category = 'sheet'
    thread.connection = 'GitHub'
  }
  if (thread.id === 'thread-dir-audit') {
    thread.category = 'slide'
    thread.connection = 'GitHub'
  }
  if (thread.id === 'thread-layout-spec') {
    thread.category = 'page'
    thread.connection = 'Local Workspace'
  }
}

export const initialProjects: Project[] = [
  { id: 'northstar', name: 'Northstar', threadIds: ['thread-index-design', 'thread-runtime-eval', 'thread-ux-review', 'thread-dir-audit', 'thread-layout-spec'] },
  { id: 'speckit', name: 'SpecKit', threadIds: ['thread-docs-pipeline'] },
  { id: 'canvaslab', name: 'CanvasLab', threadIds: ['thread-web-kit'] },
  { id: 'pulse-cli', name: 'PulseCLI', threadIds: [] },
  { id: 'dot-config', name: '.northstar', threadIds: ['thread-mcp-spec', 'thread-cli-path'], sectionId: 'sec-tools' },
  { id: 'docbridge', name: 'DocBridge', threadIds: ['thread-prompt-lib'], sectionId: 'sec-recent' },
  { id: 'gridflow', name: 'GridFlow', threadIds: [], sectionId: 'sec-recent' },
  { id: 'orbit-ui', name: 'OrbitUI', threadIds: [], sectionId: 'sec-recent' },
  { id: 'prism-render', name: 'PrismRender', threadIds: [], sectionId: 'sec-local' },
  { id: 'tracebox', name: 'TraceBox', threadIds: [], sectionId: 'sec-local' },
  { id: 'relayhub', name: 'RelayHub', threadIds: [], sectionId: 'sec-release' },
  { id: 'staticforge', name: 'StaticForge', threadIds: [], sectionId: 'sec-release' },
]

export const railSections = [
  { id: 'home', label: '主页' },
  { id: 'chats', label: '聊天' },
  { id: 'tasks', label: '任务' },
  { id: 'skills', label: '技能' },
  { id: 'review', label: '代码审查' },
  { id: 'health', label: '健康' },
  { id: 'people', label: '联系人与共享' },
  { id: 'more', label: '更多' },
  { id: 'connectors', label: '连接器' },
  { id: 'apps', label: '应用' },
  { id: 'safety', label: '安全与帮助' },
] as const

export type RailSection = (typeof railSections)[number]['id']

export interface ThreadSource {
  id: string
  name: string
  kind: 'tool' | 'web' | 'file'
  enabled: boolean
  summary: string
}

export const defaultThreadSources: ThreadSource[] = [
  { id: 'src-app-tools', name: 'ChatGPT App Tools', kind: 'tool', enabled: true, summary: '已连接本地项目文件与只读工作区检索。' },
  { id: 'src-web-search', name: '网页搜索', kind: 'web', enabled: false, summary: '开启后可实时查询外部技术文档与规范。' },
  { id: 'src-design-md', name: 'docs/WORKSPACE.md', kind: 'file', enabled: true, summary: '工作区拆分比例、终端标签与键盘导航说明。' },
  { id: 'src-audit-md', name: 'docs/CHECKLIST.md', kind: 'file', enabled: true, summary: '逐屏幕与逐按钮交互核对清单。' },
]

export interface SubagentRun {
  id: string
  name: string
  role: string
  status: '已完成' | '运行中'
  duration: string
  summary: string
}

export const defaultSubagentRuns: SubagentRun[] = [
  { id: 'sub-darwin', name: 'Darwin', role: '架构与发送状态追踪', status: '已完成', duration: '18s', summary: '定位并验证主页首次发送闭包问题及终止回复清理逻辑。' },
  { id: 'sub-planck', name: 'Planck', role: '灰度令牌统一', status: '已完成', duration: '12s', summary: '移除冗余颜色变量并统一亮暗双主题 Composer 表面。' },
  { id: 'sub-feynman', name: 'Feynman', role: '顶栏与侧边栏校验', status: '已完成', duration: '21s', summary: '完成置顶未读角标、漏斗分组筛选与右键三点菜单状态同步。' },
  { id: 'sub-turing', name: 'Turing', role: 'Diff 与工作区检查', status: '已完成', duration: '15s', summary: '验证预览/源码下拉切换、文件图标类型与轻量终端回显。' },
  { id: 'sub-curie', name: 'Curie', role: '偏好配置映射', status: '已完成', duration: '19s', summary: '检查 20+ 偏好项与集成子页到通用存储的双向绑定。' },
  { id: 'sub-noether', name: 'Noether', role: '归档与回收站验证', status: '已完成', duration: '14s', summary: '对齐对话归档计数、恢复及资料库回收站清空链路。' },
  { id: 'sub-euler', name: 'Euler', role: '快捷键冲突测试', status: '已完成', duration: '11s', summary: '校验全局 ⌘K、新对话与侧栏折叠键位监听。' },
  { id: 'sub-lovelace', name: 'Lovelace', role: '技能与插件目录', status: '已完成', duration: '16s', summary: '补全本地市场添加、自定义 MCP 表单与技能目录切换。' },
  { id: 'sub-shannon', name: 'Shannon', role: '全局命令面板', status: '已完成', duration: '9s', summary: '实现分段搜索过滤芯片与用户结果项跳转。' },
  { id: 'sub-hopper', name: 'Hopper', role: '浏览器截图验收', status: '已完成', duration: '24s', summary: '执行浅色与深色模式构建检查与逐屏点击验收。' },
]
