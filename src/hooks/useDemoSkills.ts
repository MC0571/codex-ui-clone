import { useRef, useState } from 'react'

export type SkillSource = 'personal' | 'project' | 'system' | 'recommended'
export type AddSkillMode = 'create' | 'record'

export interface DemoSkill {
  id: string
  name: string
  description: string
  source: SkillSource
  steps: string[]
  installed: boolean
  enabled: boolean
}

const sampleSkills: DemoSkill[] = [
  {
    id: 'meeting-notes', name: '会议纪要', description: '把讨论整理成决定、待办和负责人。', source: 'personal',
    steps: ['读一遍会议记录，标出明确决定。', '按负责人列出待办和截止时间。'], installed: true, enabled: true,
  },
  {
    id: 'weekly-summary', name: '项目周报', description: '从简短的项目记录中整理工作进展。', source: 'personal',
    steps: ['汇总本周交付及进展。', '列出当前阻碍和下一周的安排。'], installed: true, enabled: true,
  },
  {
    id: 'project-handoff', name: '项目交接清单', description: '编写包含当前进展、负责人和下一步的交接单。', source: 'project',
    steps: ['列出已完成和进行中的事项。', '核对每项的负责人和下一步。'], installed: true, enabled: true,
  },
  {
    id: 'brief-review', name: '说明文档检查', description: '检查标题、示例和使用说明是否完整。', source: 'project',
    steps: ['核对文档的目的和读者。', '确认示例对应当前版本。'], installed: true, enabled: true,
  },
  {
    id: 'skill-outline', name: '技能编写向导', description: '为重复执行的工作起草技能步骤。', source: 'system',
    steps: ['写出适用场景和输入。', '用简洁步骤描述预期输出。'], installed: true, enabled: true,
  },
  {
    id: 'format-table', name: '表格整理', description: '检查列名、格式和空值，生成简要说明。', source: 'system',
    steps: ['检查列名和数据类型。', '标出需要人工核对的行。'], installed: true, enabled: false,
  },
  {
    id: 'research-notes', name: '资料阅读笔记', description: '提取材料中的结论、依据与待核实的问题。', source: 'recommended',
    steps: ['记录主要结论及支持它的资料。', '列出需要补充核实的问题。'], installed: false, enabled: false,
  },
  {
    id: 'slide-outline', name: '演示提纲', description: '从一段简报整理演讲结构。', source: 'recommended',
    steps: ['为开场写出听众要理解的问题。', '按主题排列每页的要点。'], installed: false, enabled: false,
  },
]

/**
 * Manages the demo skills catalog, installation/enablement toggles, and creation modal mode.
 */
export function useDemoSkills() {
  const [items, setItems] = useState(sampleSkills)
  const [addMode, setAddMode] = useState<AddSkillMode | null>(null)
  const nextId = useRef(1)

  function setInstalled(id: string, installed: boolean) {
    setItems((current) => current.map((item) => item.id === id ? { ...item, installed, enabled: installed } : item))
  }

  function setEnabled(id: string, enabled: boolean) {
    setItems((current) => current.map((item) => item.id === id && item.installed ? { ...item, enabled } : item))
  }

  function create(name: string, description: string, steps: string[]) {
    const id = `local-skill-${nextId.current++}`
    setItems((current) => [{ id, name, description, steps, source: 'personal', installed: true, enabled: true }, ...current])
  }

  return { items, setInstalled, setEnabled, create, addMode, setAddMode }
}

export type SkillsWorkspace = ReturnType<typeof useDemoSkills>
