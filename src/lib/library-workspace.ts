import { useRef, useState } from 'react'
import type { SlideDeck } from '../components/WorkspaceArtifacts'
import {
  initialLibrarySpaces,
  initialTrashedDocs,
  libraryDocs,
  siteDocs,
  type LibraryDoc,
  type LibrarySpace,
} from './entries'

export type LibraryCollection = '全部' | '你的条目' | '与你共享' | 'Google Drive' | '回收站'
export type LibraryEntry = 'library' | 'sites'

export interface LibraryNotification {
  id: string
  title: string
  meta: string
  unread: boolean
  docId?: string
}

export interface SheetTabDraft {
  name: string
  columns: string[]
  rows: string[][]
}

export interface DocumentSpecDraft {
  kind: 'doc'
  fileExt: 'pdf' | 'docx'
  subtitle: string
  summary: string
  specs: [string, string][]
  sections: { heading: string; body: string; items?: string[] }[]
}

export interface SiteDraft {
  kind: 'site'
  url: string
  appKind: 'synth' | 'palette' | 'markdown' | 'custom'
  description: string
}

export type LibraryDraft =
  | { kind: 'page'; body: string; preview: boolean }
  | { kind: 'slide'; slides: SlideDeck['slides']; index: number }
  | { kind: 'sheet'; columns: string[]; rows: string[][]; sheets?: SheetTabDraft[]; activeSheet?: number }
  | {
      kind: 'image'
      brief: string
      caption?: string
      variant?: 'throughput' | 'architecture' | 'palette' | 'poster'
      widthLabel?: string
    }
  | DocumentSpecDraft
  | SiteDraft

export type LibraryItem = LibraryDoc & { draft?: LibraryDraft; pinned?: boolean }

export interface LibraryTemplate {
  id: string
  title: string
  description: string
  draft: Extract<LibraryDraft, { kind: 'page' | 'slide' | 'sheet' | 'image' }>
}

export const libraryTypeLabels = { page: '页面', slide: '幻灯片', sheet: '电子表格', image: '图像' } as const

export const libraryTemplates: LibraryTemplate[] = [
  {
    id: 'handoff',
    title: '项目交接清单',
    description: '记录进度、负责人和下一步。',
    draft: {
      kind: 'page',
      preview: false,
      body: '## 已完成\n\n- 整理项目资料与增量索引说明。\n\n## 待接手\n\n- 确认负责人和发布检查节点。',
    },
  },
  {
    id: 'weekly',
    title: '团队周报',
    description: '汇总本周进展以及需要协调的事项。',
    draft: {
      kind: 'page',
      preview: false,
      body: '## 本周进展\n\n完成工作台三栏交互收口与单测补充。\n\n## 下周安排\n\n继续推进文档预览器与性能压测。',
    },
  },
  {
    id: 'kickoff',
    title: '项目启动简报',
    description: '介绍目标、分工和里程碑。',
    draft: {
      kind: 'slide',
      index: 0,
      slides: [
        { title: '项目目标', body: '建立轻量可扩展的本地文档工作台。', notes: '先明确当前阶段核心价值。' },
        { title: '阶段分工', body: '索引解析、界面组件与验证脚本三条并行链路。', notes: '强调跨模块接口契约。' },
        { title: '里程碑计划', body: '第 2 周完成内部试用，第 4 周输出基准报告。', notes: '记录下一次评审时间。' },
      ],
    },
  },
  {
    id: 'status',
    title: '进展汇报',
    description: '说明当前状态和需要决定的事项。',
    draft: {
      kind: 'slide',
      index: 0,
      slides: [
        { title: '已经完成', body: '概要列出核心页面与本地状态同步进度。', notes: '突出零阻塞交付项。' },
        { title: '后续决定', body: '讨论缓存淘汰策略与静态站点输出格式。', notes: '收集成员评审意见。' },
      ],
    },
  },
  {
    id: 'expenses',
    title: '性能预算统计表',
    description: '按模块记录体积预算、实测值与余量。',
    draft: {
      kind: 'sheet',
      columns: ['模块名称', '目标预算 (KB)', '当前实测 (KB)', '状态备注'],
      rows: [
        ['核心入口 Chunk', '210', '196', '达标'],
        ['设置面板 Chunk', '95', '88', '达标'],
        ['代码审查工作区', '20', '14.7', '余量充足'],
      ],
    },
  },
  {
    id: 'timeline',
    title: '工作排期表',
    description: '按事项、负责人和状态跟踪工作。',
    draft: {
      kind: 'sheet',
      columns: ['事项', '负责人', '状态'],
      rows: [
        ['准备资料', 'Marchen', '已完成'],
        ['确认评审', 'Marchen', '进行中'],
        ['整理结论', 'Northstar 团队', '待开始'],
      ],
    },
  },
  {
    id: 'poster',
    title: '开放日海报简报',
    description: '整理标题、时间、地点和版面要求。',
    draft: {
      kind: 'image',
      brief: '主题：工程开放日\n信息：日期、议程与源码演示展位\n版面：主标题居上，保留极简几何插图与高对比留白。',
      caption: '工程开放日视觉简报预览',
      variant: 'poster',
      widthLabel: '1280 × 720 px',
    },
  },
  {
    id: 'cover',
    title: '阅读笔记封面简报',
    description: '为一组阅读笔记确定封面内容。',
    draft: {
      kind: 'image',
      brief: '标题：架构研读笔记\n主元素：矢量网格与几何分层图形\n格式：简洁浅灰底色，留出副标题区域。',
      caption: '架构研读笔记封面预览',
      variant: 'architecture',
      widthLabel: '1200 × 800 px',
    },
  },
]

export const blankPage: LibraryTemplate = {
  id: 'blank-page',
  title: '未命名页面',
  description: '从空白页面开始。',
  draft: { kind: 'page', body: '', preview: false },
}

export const blankSlides: LibraryTemplate = {
  id: 'blank-slides',
  title: '未命名幻灯片',
  description: '从一张空白幻灯片开始。',
  draft: {
    kind: 'slide',
    index: 0,
    slides: [{ title: '', body: '', notes: '' }],
  },
}

const DEFAULT_PAGE_BODIES: Record<string, string> = {
  d2: [
    '## 评审背景',
    '',
    '本次评审围绕资料空间详情页的六类工作区展开：页面编辑器、幻灯片画布、电子表格公式栏、高分辨率图像查看器、嵌入式站点预览器以及空间级看板。',
    '',
    '## 核心决议',
    '',
    '- 页面类内容采用无边框白底画布，保持 803px 正文列宽与行间区块拖拽手柄。',
    '- 所有详情页底部固定保留「新聊天 / 随心输入」浮层，支持边浏览文档边向助手追问。',
    '- 单击列表行或网格卡片直接进入对应详情工作区，去掉多余的中间预览弹窗。',
    '',
    '## 下一步跟进',
    '',
    '- 核对深色模式与窄屏 1440×900 下的工具栏按钮折行安全区。',
    '- 完成单元测试与端到端交互校验脚本覆盖。',
  ].join('\n'),
  d6: [
    '## 架构对比结论',
    '',
    '在本地 10,000 篇 Markdown 文档基准下，采用分片指纹结合 Worker 后台增量解析相比全量扫描可降低 78% 的热更新延迟。',
    '',
    '## 边界约束',
    '',
    '- 索引快照持久化采用原子替换，避免进程中断导致索引损坏。',
    '- 所有交叉引用检查结果与侧栏摘要面板共享同一状态源。',
  ].join('\n'),
  d7: [
    '## Northstar 静态文档站规格',
    '',
    '支持一键将本地目录导出为零运行时依赖的静态站点，内置全文前缀检索、目录锚点跳转与浅暗自适应配色方案。',
    '',
    '- 构建输出体积目标控制在 120 KB（gzip 前）以内。',
    '- 支持通过「站点」内嵌预览器直接交互调试。',
  ].join('\n'),
}

const DEFAULT_SLIDE_DECKS: Record<string, SlideDeck['slides']> = {
  'd-slide-1': [
    {
      title: 'Northstar 架构演进路线',
      body: '增量索引与本地知识图谱引擎 · Q1–Q4\n主线指标：冷启动 < 180ms · 热更新 P95 < 24ms · 零云端依赖',
      notes: '先总览 Northstar 从单线程扫描演进为分片增量引擎的三个关键里程碑。',
    },
    {
      title: '四阶段索引优化周期',
      body: '阶段一：内容哈希分片（45ms）\n阶段二：Worker 并发语法解析（28ms）\n阶段三：双向引用增量 diff（14ms）\n阶段四：前缀 Trie 热加载（8ms）',
      notes: '对比四个阶段在相同 10k 文档样本集下的延迟变化与内存占用上限。',
    },
    {
      title: '桌面工作台协同体验',
      body: '• 文档、幻灯片与表格采用统一 50.6px 顶栏工作区\n• 内嵌浏览器沙盒支持波形与配色实时调试\n• 底部新聊天浮层随时针对当前页面发起分析',
      notes: '最后留出 5 分钟演示内嵌站点与底部 AI 助手联动流程。',
    },
  ],
}

const DEFAULT_SHEETS: Record<string, SheetTabDraft[]> = {
  d3: [
    {
      name: '核心指标总览',
      columns: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
      rows: [
        ['模块编号', '子系统名称', '目标阈值', '当前实测 (ms)', '基线对比', '压缩体积 (KB)', '状态', '负责组'],
        ['NS-01', '分片扫描器', '25', '18.4', '-26%', '42.0', '达标', '核心引擎'],
        ['NS-02', '双向链接解析', '15', '11.2', '-25%', '28.5', '达标', '核心引擎'],
        ['NS-03', '前缀检索 Trie', '10', '6.8', '-32%', '19.4', '达标', '检索组'],
        ['NS-04', 'Diff 视图计算', '20', '14.6', '-27%', '31.2', '达标', '工作台'],
        ['NS-05', '静态站点输出', '40', '33.0', '-18%', '62.9', '关注', '发布组'],
        ['合计', '全链路汇总', '=SUM(C2:C6)', '=SUM(D2:D6)', '-25%', '=SUM(F2:F6)', '正常', 'Northstar'],
        ['均值', '单模块平均', '=AVG(C2:C6)', '=AVG(D2:D6)', '-', '=AVG(F2:F6)', '-', '-'],
      ],
    },
    {
      name: '环境规格矩阵',
      columns: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
      rows: [
        ['运行环境', 'CPU 架构', 'Node 版本', '冷启动 (ms)', '热重载 (ms)', '峰值内存 (MB)', '通过率', '备注'],
        ['macOS Desktop', 'arm64', '22.x', '168', '19', '112', '100%', '主基线'],
        ['Linux CI', 'x86_64', '22.x', '192', '24', '128', '100%', '无缓存冷跑'],
        ['Browser Sandbox', 'wasm32', 'browser', '215', '31', '94', '100%', '离线模式'],
      ],
    },
  ],
}

export function normalizeSheetDraft(draft: Extract<LibraryDraft, { kind: 'sheet' }>): {
  sheets: SheetTabDraft[]
  activeSheet: number
} {
  if (draft.sheets && draft.sheets.length > 0) {
    return {
      sheets: draft.sheets,
      activeSheet: Math.max(0, Math.min(draft.activeSheet ?? 0, draft.sheets.length - 1)),
    }
  }
  return {
    sheets: [{ name: '工作表 1', columns: draft.columns, rows: draft.rows }],
    activeSheet: 0,
  }
}

export function getLibraryDraft(doc: LibraryItem): LibraryDraft | undefined {
  if (doc.draft) return doc.draft
  if (doc.kind === 'site') {
    const appKind = doc.id === 'site1' ? 'synth' : doc.id === 'site2' ? 'palette' : doc.id === 'site3' ? 'markdown' : 'custom'
    return {
      kind: 'site',
      url: doc.url ?? `https://${doc.id}.northstar.example/`,
      appKind,
      description: doc.excerpt ?? doc.meta,
    }
  }
  if (doc.kind === 'doc') {
    const ext = doc.fileExt === 'pdf' || doc.title.toLowerCase().endsWith('.pdf') ? 'pdf' : 'docx'
    return {
      kind: 'doc',
      fileExt: ext,
      subtitle: ext === 'pdf'
        ? 'Northstar Core Architecture Specification · Revision 2.0 · Offline-First Engine'
        : 'Northstar Engineering Documentation · Standard Working Draft · Internal Demo',
      summary: doc.excerpt ?? '本文档用于展示本地优先索引工作台的格式规范、关键参数矩阵以及可执行验收步骤。',
      specs: [
        ['文档格式', ext.toUpperCase()],
        ['所属模块', doc.spaceName ?? 'Northstar 核心工程'],
        ['文件体积', doc.sizeLabel ?? '640 KB'],
        ['索引分片', 'SHA-256 块指纹（4 KB）'],
        ['目标延迟', '< 25 ms（P95 增量检索）'],
        ['状态基线', doc.meta],
      ],
      sections: [
        {
          heading: '1. 设计目标与覆盖范围',
          body: doc.excerpt ?? '在无外部服务依赖的前提下，实现秒级全量初始化与毫秒级增量更新，保证大型工作区文件浏览与搜索的连贯体验。',
        },
        {
          heading: '2. 验证条目与核对清单',
          body: '每次合并前需逐项验证以下工程门禁：',
          items: [
            '静态类型检查与生产打包零告警通过；',
            '亮暗双主题及 1440×900 / 1866×1050 视口布局无溢出；',
            '增量变更差异面板与行号偏移检索 100% 对齐。',
          ],
        },
      ],
    }
  }
  if (doc.kind === 'page') {
    return {
      kind: 'page',
      preview: true,
      body: DEFAULT_PAGE_BODIES[doc.id] ?? [
        '## 概览与背景',
        '',
        doc.excerpt ?? '整理当前阶段的上下文信息、依赖关系以及待核对的设计细节。',
        '',
        '## 行动清单',
        '',
        '- 确认相关模块接口与目录结构保持一致。',
        '- 同步更新文档检查清单与测试样本。',
      ].join('\n'),
    }
  }
  if (doc.kind === 'sheet') {
    const sheets = DEFAULT_SHEETS[doc.id] ?? [
      {
        name: '总览表',
        columns: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
        rows: [
          ['编号', '项目名称', '类别', '计划值', '实际值', '偏差', '状态', '备注'],
          ['1', '索引分片模块', '核心', '120', '98', '-18%', '已完成', '低于预算'],
          ['2', '预览渲染通道', '界面', '80', '74', '-7%', '已完成', '稳定'],
          ['3', '工作区差异对比', '工具', '60', '52', '-13%', '进行中', '本周合入'],
          ['汇总', '合计指标', '-', '=SUM(D2:D4)', '=SUM(E2:E4)', '-', '正常', '示例数据'],
        ],
      },
      {
        name: '分项明细',
        columns: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
        rows: [
          ['分项', '责任模块', '指标', '数值', '单位', '阈值', '判定', '说明'],
          ['AST 解析', 'parser', 'P95', '12.4', 'ms', '20', '通过', '10k 行输入'],
          ['符号跳转', 'search', 'P95', '5.1', 'ms', '15', '通过', '大小写不敏感'],
        ],
      },
    ]
    return {
      kind: 'sheet',
      columns: sheets[0].columns,
      rows: sheets[0].rows,
      sheets,
      activeSheet: 0,
    }
  }
  if (doc.kind === 'slide') {
    return {
      kind: 'slide',
      index: 0,
      slides: DEFAULT_SLIDE_DECKS[doc.id] ?? [{ title: '', body: '', notes: '' }],
    }
  }
  return {
    kind: 'image',
    brief: '主题：增量索引分段耗时基准曲线\n曲线对比：全量扫描线性增长 vs 分片指纹增量阶梯曲线\n标注：展示各分片窗口节省的解析耗时总量',
    caption: doc.title,
    variant: 'throughput',
    widthLabel: '1320 × 760 px · SVG',
  }
}

const initialNotifications: LibraryNotification[] = [
  { id: 'notif-1', title: 'Northstar 文档站草稿已就绪', meta: '12 分钟前 · 页面已同步', unread: true, docId: 'site1' },
  { id: 'notif-2', title: '架构评审记录待核对', meta: '1 小时前 · 与你共享', unread: true, docId: 'd6' },
]

export function useDemoLibrary() {
  const [docs, setDocs] = useState<LibraryItem[]>(() => [...libraryDocs, ...siteDocs])
  const [trashedDocs, setTrashedDocs] = useState<LibraryItem[]>(initialTrashedDocs)
  const [spaces, setSpaces] = useState<LibrarySpace[]>(initialLibrarySpaces)
  const [collection, setCollection] = useState<LibraryCollection>('全部')
  const [opened, setOpened] = useState<{ entry: LibraryEntry; id: string } | null>(null)
  const [openedSpaceId, setOpenedSpaceId] = useState<string | null>(null)
  const [notifications, setNotifications] = useState<LibraryNotification[]>(initialNotifications)
  const nextId = useRef(1)

  function selectCollection(value: LibraryCollection) {
    setCollection(value)
    setOpened(null)
    setOpenedSpaceId(null)
  }

  function openSpace(spaceId: string) {
    setOpened(null)
    setOpenedSpaceId(spaceId)
  }

  function openDoc(entry: LibraryEntry, id: string) {
    setOpenedSpaceId(null)
    setOpened({ entry, id })
    setDocs((current) => {
      const target = current.find((doc) => doc.id === id)
      if (!target) return current
      const nextMeta = target.kind === 'site'
        ? target.meta
        : '刚刚'
      const updated: LibraryItem = { ...target, meta: nextMeta }
      return [updated, ...current.filter((doc) => doc.id !== id)]
    })
  }

  function createSpace(title: string) {
    const id = `space-${nextId.current++}`
    const created: LibrarySpace = {
      id,
      title,
      description: `集中管理「${title}」相关的页面、方案文档、任务看板与静态站点预览。`,
      boardTitle: '任务推进看板',
      boardNote: '点击任意卡片展开详述，或切换「内容」标签浏览此空间关联的全部资料。',
      columns: [
        { id: `${id}-todo`, title: '待评估', cards: [{ id: `${id}-c1`, title: '梳理初始目标与范围', tag: '规划', subtitle: '待拆解', detail: '补充核心功能清单与依赖说明。' }] },
        { id: `${id}-doing`, title: '进行中', cards: [] },
        { id: `${id}-done`, title: '已完成', cards: [] },
      ],
    }
    setSpaces((current) => [...current, created])
    openSpace(id)
    return created
  }

  function renameSpace(id: string, title: string) {
    setSpaces((current) => current.map((space) => (space.id === id ? { ...space, title } : space)))
    setDocs((current) => current.map((doc) => (doc.spaceId === id ? { ...doc, spaceName: title } : doc)))
  }

  function create(entry: LibraryEntry, title: string, draft: LibraryDraft) {
    const id = `library-draft-${nextId.current++}`
    const doc: LibraryItem = { id, title, kind: entry === 'sites' ? 'site' : draft.kind, meta: '刚刚', owner: '你', draft }
    setDocs((current) => [doc, ...current])
    setCollection('全部')
    setOpenedSpaceId(null)
    setOpened({ entry, id })
  }

  function createEntryDoc(entry: LibraryEntry, title: string, kind: LibraryDoc['kind'], body?: string, spaceId?: string) {
    const id = `library-item-${nextId.current++}`
    const matchedSpace = spaceId ? spaces.find((s) => s.id === spaceId) : undefined
    const doc: LibraryItem = {
      id,
      title,
      kind,
      meta: '刚刚',
      owner: '你',
      spaceId: matchedSpace?.id,
      spaceName: matchedSpace?.title,
      url: kind === 'site' ? `https://${id}.northstar.example/` : undefined,
      draft: kind === 'slide'
        ? blankSlides.draft
        : kind === 'site'
          ? { kind: 'site', url: `https://${id}.northstar.example/`, appKind: 'custom', description: body ?? title }
          : kind === 'image'
            ? { kind: 'image', brief: body ?? title, caption: title, variant: 'throughput', widthLabel: '1280 × 720 px' }
            : { kind: 'page', body: body ?? `# ${title}\n\n在这里继续编辑或审阅文档内容。`, preview: true },
    }
    setDocs((current) => [doc, ...current])
    setCollection('全部')
    setOpenedSpaceId(null)
    setOpened({ entry, id })
    return doc
  }

  function togglePin(id: string) {
    setDocs((current) => current.map((d) => (d.id === id ? { ...d, pinned: !d.pinned } : d)))
  }

  function toggleFavorite(id: string) {
    setDocs((current) => current.map((d) => (d.id === id ? { ...d, favorite: !d.favorite } : d)))
  }

  function trashDoc(id: string) {
    const target = docs.find((d) => d.id === id)
    if (!target) return
    setDocs((current) => current.filter((d) => d.id !== id))
    setTrashedDocs((current) => [{ ...target, deletedAt: '刚刚' }, ...current])
    if (opened?.id === id) setOpened(null)
  }

  function trashMany(ids: string[]) {
    if (!ids.length) return
    const idSet = new Set(ids)
    const removed = docs.filter((d) => idSet.has(d.id)).map((d) => ({ ...d, deletedAt: '刚刚' }))
    if (!removed.length) return
    setDocs((current) => current.filter((d) => !idSet.has(d.id)))
    setTrashedDocs((current) => [...removed, ...current])
    if (opened && idSet.has(opened.id)) setOpened(null)
  }

  function restoreDoc(id: string) {
    const target = trashedDocs.find((d) => d.id === id)
    if (!target) return
    setTrashedDocs((current) => current.filter((d) => d.id !== id))
    setDocs((current) => [target, ...current])
  }

  function purgeDoc(id: string) {
    setTrashedDocs((current) => current.filter((d) => d.id !== id))
  }

  function emptyTrash() {
    setTrashedDocs([])
  }

  function markAllNotificationsRead() {
    setNotifications((current) => current.map((n) => ({ ...n, unread: false })))
  }

  function markNotificationRead(id: string) {
    setNotifications((current) => current.map((n) => (n.id === id ? { ...n, unread: false } : n)))
  }

  return {
    docs,
    setDocs,
    trashedDocs,
    spaces,
    openedSpaceId,
    setOpenedSpaceId,
    openSpace,
    openDoc,
    createSpace,
    renameSpace,
    collection,
    selectCollection,
    opened,
    setOpened,
    create,
    createEntryDoc,
    togglePin,
    toggleFavorite,
    trashDoc,
    trashMany,
    restoreDoc,
    purgeDoc,
    emptyTrash,
    notifications,
    markAllNotificationsRead,
    markNotificationRead,
  }
}

export type DemoLibrary = ReturnType<typeof useDemoLibrary>
