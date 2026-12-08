import { useState } from 'react'
import type { DiffLayout } from '../components/WorkspaceDiff'

export type ReviewGroup = 'recent' | 'authored' | 'requested' | 'team' | 'merged'
export type ReviewLayout = 'auto' | DiffLayout

export interface PullRequest {
  number: number
  title: string
  repository: string
  branch: string
  summary: string
  group: Exclude<ReviewGroup, 'recent'>
  files: string[]
}

export const pullRequests: PullRequest[] = [
  { number: 42, title: '完善项目检查清单和主题设置', repository: 'demo/workspace', branch: 'docs/checklist-and-theme', summary: '更新文档检查清单的最后一项，并让示例样式声明同时支持浅色与深色。', group: 'authored', files: ['docs/CHECKLIST.md', 'src/theme.css'] },
  { number: 39, title: '明确产品愿景的描述', repository: 'demo/guides', branch: 'docs/vision-summary', summary: '补充产品愿景中有关练习、目标和反馈的说明。', group: 'authored', files: ['VISION.md'] },
  { number: 37, title: '整理文档审核步骤', repository: 'demo/guides', branch: 'docs/review-checklist', summary: '安排审核时阅读文档差异的顺序。', group: 'authored', files: ['docs/CHECKLIST.md'] },
  { number: 28, title: '响应系统外观设置', repository: 'demo/workspace', branch: 'style/system-theme', summary: '审查主题声明，以确认颜色模式随系统外观变化。', group: 'requested', files: ['src/theme.css'] },
  { number: 24, title: '复核说明文档改动', repository: 'demo/guides', branch: 'docs/review-guide', summary: '查看项目介绍与检查清单是否一致。', group: 'team', files: ['VISION.md', 'docs/CHECKLIST.md'] },
  { number: 19, title: '更新发布文档检查方式', repository: 'demo/workspace', branch: 'docs/release-check', summary: '说明如何在发布前检查文档变更。', group: 'merged', files: ['docs/CHECKLIST.md'] },
]

/**
 * Manages the demo code review pull requests, selection history, pins, viewed files, and draft state.
 */
export function useDemoCodeReview() {
  const [history, setHistory] = useState<{ entries: (number | null)[]; index: number }>({ entries: [null], index: 0 })
  const [recent, setRecent] = useState<number[]>([])
  const [pinned, setPinned] = useState<number[]>([])
  const [viewed, setViewed] = useState<Record<number, string[]>>({})
  const [drafts, setDrafts] = useState<Record<number, string>>({})
  const [layout, setLayout] = useState<ReviewLayout>('auto')
  const active = pullRequests.find((item) => item.number === history.entries[history.index])

  function select(number: number) {
    setHistory((current) => current.entries[current.index] === number ? current : {
      entries: [...current.entries.slice(0, current.index + 1), number], index: current.index + 1,
    })
    setRecent((current) => [number, ...current.filter((item) => item !== number)].slice(0, 6))
  }

  function stepHistory(direction: -1 | 1) {
    setHistory((current) => ({ ...current, index: Math.max(0, Math.min(current.index + direction, current.entries.length - 1)) }))
  }

  function setViewedFile(number: number, file: string, checked: boolean) {
    setViewed((current) => {
      const files = (current[number] ?? []).filter((entry) => entry !== file)
      return { ...current, [number]: checked ? [...files, file] : files }
    })
  }

  return {
    active, recent, pinned, viewed, drafts, layout, setLayout, select, stepHistory, setViewedFile,
    canGoBack: history.index > 0,
    canGoForward: history.index < history.entries.length - 1,
    togglePin: (number: number) => setPinned((current) => current.includes(number) ? current.filter((item) => item !== number) : [...current, number]),
    saveDraft: (number: number, draft: string) => setDrafts((current) => ({ ...current, [number]: draft })),
  }
}

export type ReviewWorkspace = ReturnType<typeof useDemoCodeReview>
