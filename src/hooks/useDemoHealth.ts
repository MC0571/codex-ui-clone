import { useRef, useState } from 'react'
import { healthCards } from '../lib/entries'

export type HealthView = 'home' | 'records' | 'account'

export interface HealthTopic {
  icon: string
  title: string
  description: string
  detail: string
}

const extraTopics: HealthTopic[] = [
  { icon: '🌙', title: '睡眠', description: '了解最近睡眠习惯并整理改善方向。', detail: '睡眠记录只能用于界面演示。实际健康建议应由合格的医疗专业人员提供。' },
  { icon: '🏃', title: '运动', description: '从日常活动中整理适合的练习计划。', detail: '演示内容不构成训练或康复建议。请根据自身情况咨询专业人员。' },
  { icon: '🥗', title: '饮食', description: '查看饮食记录，整理可执行的下一步。', detail: '演示内容不构成营养或医疗建议。' },
  { icon: '🫀', title: '心血管健康', description: '整理心血管相关记录与问题。', detail: '演示内容不构成诊断或治疗建议。' },
  { icon: '🧘', title: '压力与情绪', description: '整理压力来源和可以尝试的调节方式。', detail: '如果你正处于危机中，请联系当地紧急服务或可信赖的专业人员。' },
  { icon: '💊', title: '用药记录', description: '查看用药提醒和记录。', detail: '演示项目不会读取真实用药数据。请勿据此调整用药。' },
]

const allTopics: HealthTopic[] = [...healthCards.map((item) => ({ ...item, detail: '这是一个健康主题的本地演示说明。实际应用中，这里会展示与你记录相关的内容。' })), ...extraTopics]

/**
 * Manages the demo health workspace views, topic carousel, records, attachments, and composer draft.
 */
export function useDemoHealth() {
  const [view, setView] = useState<HealthView>('home')
  const [page, setPage] = useState(0)
  const [connected, setConnected] = useState(false)
  const [selected, setSelected] = useState<HealthTopic | null>(null)
  const [connectOpen, setConnectOpen] = useState(false)
  const [records, setRecords] = useState<string[]>([])
  const [message, setMessage] = useState('')
  const [attachments, setAttachments] = useState<string[]>([])
  const fileInput = useRef<HTMLInputElement>(null)

  const pageCount = Math.ceil(allTopics.length / 3)
  const topics = allTopics.slice(page * 3, page * 3 + 3)

  function send() {
    const text = message.trim()
    if (!text) return
    setRecords((current) => [...current, text])
    setMessage('')
  }

  return {
    view, setView, page, setPage, pageCount, topics, connected, setConnected,
    selected, setSelected, connectOpen, setConnectOpen, records, setRecords,
    message, setMessage, attachments, setAttachments, fileInput, send,
  }
}

export type HealthWorkspace = ReturnType<typeof useDemoHealth>
