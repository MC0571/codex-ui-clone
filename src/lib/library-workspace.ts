import { useRef, useState } from 'react'
import type { SlideDeck } from '../components/WorkspaceArtifacts'
import { libraryDocs, siteDocs, type LibraryDoc } from './entries'

export type LibraryCollection = '全部' | '你的条目' | '与你共享' | 'Google Drive' | '回收站'
export type LibraryEntry = 'library' | 'sites'

export interface LibraryNotification {
  id: string
  title: string
  meta: string
  unread: boolean
  docId?: string
}

export type LibraryDraft =
  | { kind: 'page'; body: string; preview: boolean }
  | { kind: 'slide'; slides: SlideDeck['slides']; index: number }
  | { kind: 'sheet'; columns: string[]; rows: string[][] }
  | { kind: 'image'; brief: string }

export type LibraryItem = LibraryDoc & { draft?: LibraryDraft; pinned?: boolean }

export interface LibraryTemplate {
  id: string
  title: string
  description: string
  draft: LibraryDraft
}

export const libraryTypeLabels = { page: '页面', slide: '幻灯片', sheet: '电子表格', image: '图像' } as const

export const libraryTemplates: LibraryTemplate[] = [
  { id: 'handoff', title: '项目交接清单', description: '记录进度、负责人和下一步。', draft: {
    kind: 'page', preview: false, body: '## 已完成\n\n- 整理项目资料。\n\n## 待接手\n\n- 确认负责人和截止日期。',
  } },
  { id: 'weekly', title: '团队周报', description: '汇总本周进展以及需要协调的事项。', draft: {
    kind: 'page', preview: false, body: '## 本周进展\n\n记录已完成的工作。\n\n## 下周安排\n\n列出需要跟进的事项。',
  } },
  { id: 'kickoff', title: '项目启动简报', description: '介绍目标、分工和里程碑。', draft: {
    kind: 'slide', index: 0, slides: [
      { title: '目标', body: '说明项目希望解决的问题。', notes: '用一句话介绍背景。' },
      { title: '分工', body: '确定每项工作的负责人。', notes: '确认人员与交接时间。' },
      { title: '里程碑', body: '安排第一次成果检查。', notes: '记录下一次同步时间。' },
    ],
  } },
  { id: 'status', title: '进展汇报', description: '说明当前状态和需要决定的事项。', draft: {
    kind: 'slide', index: 0, slides: [
      { title: '已经完成', body: '概要列出已交付的工作。', notes: '' },
      { title: '后续决定', body: '列出需要讨论的选项。', notes: '' },
    ],
  } },
  { id: 'expenses', title: '活动支出表', description: '用项目、预算和实付三列记录开支。', draft: {
    kind: 'sheet', columns: ['项目', '预算', '实付'], rows: [['场地', '3000', ''], ['材料', '800', ''], ['交通', '500', '']],
  } },
  { id: 'timeline', title: '工作排期表', description: '按事项、负责人和状态跟踪工作。', draft: {
    kind: 'sheet', columns: ['事项', '负责人', '状态'], rows: [['准备资料', '', '待开始'], ['确认评审', '', '进行中'], ['整理结论', '', '待开始']],
  } },
  { id: 'poster', title: '开放日海报简报', description: '整理标题、时间、地点和版面要求。', draft: {
    kind: 'image', brief: '主题：社区开放日\n信息：日期、地点与报名方式\n版面：把时间和地点放在醒目处，留出报名二维码位置。',
  } },
  { id: 'cover', title: '阅读笔记封面简报', description: '为一组阅读笔记确定封面内容。', draft: {
    kind: 'image', brief: '标题：本月阅读笔记\n主元素：书页与便笺\n格式：竖版，留出作者和月份的位置。',
  } },
]

export const blankPage: LibraryTemplate = {
  id: 'blank-page', title: '未命名页面', description: '从空白页面开始。', draft: { kind: 'page', body: '', preview: false },
}

export const blankSlides: LibraryTemplate = {
  id: 'blank-slides', title: '未命名幻灯片', description: '从一张空白幻灯片开始。', draft: {
    kind: 'slide', index: 0, slides: [{ title: '', body: '', notes: '' }],
  },
}

export function getLibraryDraft(doc: LibraryItem): LibraryDraft | undefined {
  if (doc.draft) return doc.draft
  if (doc.kind === 'page' || doc.kind === 'doc') return { kind: 'page', preview: true, body: '## 记录\n\n- 确认需要跟进的事项。\n- 整理相关资料。' }
  if (doc.kind === 'sheet') return { kind: 'sheet', columns: ['项目', '金额', '备注'], rows: [['示例项目', '500', '待核对'], ['', '', '']] }
  if (doc.kind === 'slide') return blankSlides.draft
  if (doc.kind === 'image') return { kind: 'image', brief: '' }
}

const initialNotifications: LibraryNotification[] = [
  { id: 'notif-1', title: 'Northstar 文档站草稿已就绪', meta: '12 分钟前 · 页面已同步', unread: true, docId: 'site1' },
  { id: 'notif-2', title: '视觉复刻检查清单待核对', meta: '1 小时前 · 与你共享', unread: true, docId: 'd6' },
]

export function useDemoLibrary() {
  const [docs, setDocs] = useState<LibraryItem[]>(() => [...libraryDocs, ...siteDocs])
  const [trashedDocs, setTrashedDocs] = useState<LibraryItem[]>([])
  const [collection, setCollection] = useState<LibraryCollection>('全部')
  const [opened, setOpened] = useState<{ entry: LibraryEntry; id: string } | null>(null)
  const [notifications, setNotifications] = useState<LibraryNotification[]>(initialNotifications)
  const nextId = useRef(1)

  function selectCollection(value: LibraryCollection) {
    setCollection(value)
    setOpened(null)
  }

  function create(entry: LibraryEntry, title: string, draft: LibraryDraft) {
    const id = `library-draft-${nextId.current++}`
    const doc: LibraryItem = { id, title, kind: entry === 'sites' ? 'site' : draft.kind, meta: '刚刚 · 本地草稿', owner: '你', draft }
    setDocs((current) => [doc, ...current])
    setCollection('你的条目')
    setOpened({ entry, id })
  }

  function createEntryDoc(entry: LibraryEntry, title: string, kind: LibraryDoc['kind'], body?: string) {
    const id = `library-item-${nextId.current++}`
    const doc: LibraryItem = {
      id,
      title,
      kind,
      meta: '刚刚 · 本地新建',
      owner: '你',
      draft: kind === 'slide'
        ? blankSlides.draft
        : { kind: 'page', body: body ?? `# ${title}\n\n在这里继续编辑或审阅文档内容。`, preview: true },
    }
    setDocs((current) => [doc, ...current])
    setCollection('你的条目')
    setOpened({ entry, id })
    return doc
  }

  function togglePin(id: string) {
    setDocs((current) => current.map((d) => (d.id === id ? { ...d, pinned: !d.pinned } : d)))
  }

  function trashDoc(id: string) {
    const target = docs.find((d) => d.id === id)
    if (!target) return
    setDocs((current) => current.filter((d) => d.id !== id))
    setTrashedDocs((current) => [target, ...current])
    if (opened?.id === id) setOpened(null)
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
    collection,
    selectCollection,
    opened,
    setOpened,
    create,
    createEntryDoc,
    togglePin,
    trashDoc,
    restoreDoc,
    purgeDoc,
    emptyTrash,
    notifications,
    markAllNotificationsRead,
    markNotificationRead,
  }
}

export type DemoLibrary = ReturnType<typeof useDemoLibrary>
