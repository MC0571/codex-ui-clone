import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { Check, ChevronDown, CircleDot, Copy, Layers, MoreHorizontal, RotateCw, Search, Settings, X } from 'lucide-react'
import { SkillGradientIcon } from './BrandIcons'
import { CodexSwitch } from './CodexControls'
import { Modal } from './Modal'
import type { AddSkillMode, DemoSkill, SkillSource, SkillsWorkspace } from '../hooks/useDemoSkills'
import './skills-workspace.css'

export { useDemoSkills, type AddSkillMode, type DemoSkill, type SkillSource, type SkillsWorkspace } from '../hooks/useDemoSkills'

const sources: { id: SkillSource; label: string }[] = [
  { id: 'personal', label: '个人' },
  { id: 'project', label: '示例项目' },
  { id: 'system', label: '系统' },
  { id: 'recommended', label: '推荐' },
]

interface SkillsPageProps {
  workspace: SkillsWorkspace
  onOpenPlugins?: () => void
  onOpenSettings: () => void
  onTry: (skill: string) => void
  onAction: (message: string) => void
}

interface SkillDocRow {
  when: string
  tool: string
  pattern: string
  why: string
}

interface SkillDocSpec {
  introBefore: string
  codeRef: string
  introAfter: string
  sectionTitle: string
  rows: SkillDocRow[]
}

const SKILL_DOC_OVERRIDES: Record<string, SkillDocSpec> = {
  'meeting-notes': {
    introBefore: '当需要将语音转写、聊天记录或零散会议草稿提炼成可执行结论时使用本技能。可配合',
    codeRef: 'weekly-summary',
    introAfter: '协同输出跨周追踪台账：前者负责单次会议拍板，后者沉淀周度趋势。',
    sectionTitle: '按输入材料路由',
    rows: [
      { when: '含明确发言人与时间戳的会议纪要原文', tool: 'read_file', pattern: 'notes/*.md', why: '保留决议上下文与责任人归属' },
      { when: '群聊截图或零散讨论片段', tool: 'extract_tasks', pattern: 'action-tracker.json', why: '自动去重并补全缺失截止日期' },
      { when: '跨团队评审需要会后邮件同步', tool: 'draft_summary', pattern: 'email-recap/v2', why: '输出可直接转发的高管摘要与待办' },
    ],
  },
  'weekly-summary': {
    introBefore: '用于从提交记录、工单变更与日常笔记中生成结构化周报，与',
    codeRef: 'meeting-notes',
    introAfter: '互补：保留关键里程碑与阻碍清单，避免流水账堆砌。',
    sectionTitle: '按信息源路由',
    rows: [
      { when: 'Git 提交历史与 PR 合并记录', tool: 'git_digest', pattern: 'main..HEAD', why: '按模块归类已完成交付项' },
      { when: '跨项目进度表与里程碑节点', tool: 'sheet_sync', pattern: 'roadmap/q4-milestones', why: '对齐计划日期与实际延期原因' },
      { when: '阻塞问题与下周优先事项', tool: 'risk_matrix', pattern: 'blockers-p0-p1', why: '明确协同方与需要升级的决策' },
    ],
  },
  'project-handoff': {
    introBefore: '当任务需要移交至其他开发者或值班团队时使用。它会读取',
    codeRef: 'AGENTS.md',
    introAfter: '与当前分支状态，生成带验证命令与未决风险的完整交接单。',
    sectionTitle: '按交接阶段路由',
    rows: [
      { when: '功能开发已完成但尚未合入主干', tool: 'branch_audit', pattern: 'git diff --stat', why: '列出改动文件、测试覆盖与待审 PR' },
      { when: '存在线上告警或灰度回滚预案', tool: 'runbook_check', pattern: 'docs/ops/*.md', why: '确保接手人可直接执行排障命令' },
      { when: '跨模块依赖尚未闭环', tool: 'handoff_table', pattern: 'owner/next-step', why: '标明每位负责人与预期完成窗口' },
    ],
  },
}

function getSkillDoc(skill: DemoSkill): SkillDocSpec {
  const override = SKILL_DOC_OVERRIDES[skill.id]
  if (override) return override
  return {
    introBefore: `${skill.description} 当任务需要标准化的执行路径与可复现输出时启用本技能，并可结合`,
    codeRef: `${skill.id}-template`,
    introAfter: '确保输入校验、工具调用与最终交付格式保持一致。',
    sectionTitle: '按场景路由',
    rows: [
      { when: '首次收集上下文与原始约束条件', tool: 'inspect_context', pattern: `${skill.source}/*.md`, why: '避免遗漏前置依赖或隐含边界' },
      { when: '生成结构化草稿与中间产物', tool: 'run_skill_step', pattern: `${skill.id}/draft`, why: '保持输出字段稳定、可直接审阅' },
      { when: '交付前最终自检与格式校验', tool: 'verify_output', pattern: 'checklist/strict', why: '确保结果满足当前工作区规范' },
    ],
  }
}

export function SkillsPage({ workspace, onOpenSettings, onTry, onAction }: SkillsPageProps) {
  const [source, setSource] = useState<SkillSource>('personal')
  const [query, setQuery] = useState('')
  const [showAll, setShowAll] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [detailMenuOpen, setDetailMenuOpen] = useState(false)
  const { addMode, setAddMode } = workspace
  const [refreshing, setRefreshing] = useState(false)
  const [refreshed, setRefreshed] = useState(false)
  const searchRef = useRef<HTMLInputElement>(null)
  const addRef = useRef<HTMLDetailsElement>(null)
  const term = query.trim().toLocaleLowerCase()
  const installed = workspace.items.filter((skill) => skill.installed)
  const itemsInScope = workspace.items.filter((skill) => skill.source === source)
  const searchResults = term ? workspace.items.filter((skill) => `${skill.name} ${skill.description}`.toLocaleLowerCase().includes(term)) : null
  const selected = workspace.items.find((skill) => skill.id === selectedId) ?? null

  useEffect(() => {
    setDetailMenuOpen(false)
  }, [selectedId])

  useEffect(() => {
    if (!refreshing) return
    const timer = window.setTimeout(() => {
      setRefreshing(false)
      setRefreshed(true)
    }, 300)
    return () => window.clearTimeout(timer)
  }, [refreshing])

  function clearSearch() {
    setQuery('')
    searchRef.current?.focus()
  }

  function launchEditor(mode: AddSkillMode) {
    if (addRef.current) {
      addRef.current.open = false
      addRef.current.querySelector('summary')?.focus()
    }
    setAddMode(mode)
  }

  async function copyMarkdown(skill: DemoSkill) {
    const content = [`# ${skill.name}`, skill.description, '## 步骤', ...skill.steps.map((step, index) => `${index + 1}. ${step}`)].join('\n\n')
    try {
      await navigator.clipboard.writeText(content)
      onAction('已复制技能 Markdown')
    } catch {
      onAction('无法写入剪贴板，请检查浏览器权限。')
    }
  }

  function renderList(items: DemoSkill[]) {
    return (
      <ul className="skills-list">
        {items.map((skill) => (
          <li key={skill.id}>
            <button type="button" className="skills-card" aria-label={`查看技能「${skill.name}」`} onClick={() => setSelectedId(skill.id)}>
              <span className="skills-card__icon" aria-hidden="true">
                <SkillGradientIcon name={skill.name} id={skill.id} size={32} />
              </span>
              <span className="skills-card__text">
                <strong>{skill.name}</strong>
                <small>{skill.description}</small>
              </span>
              {skill.installed && (
                <span className="skills-card__status" data-enabled={skill.enabled} aria-label={skill.enabled ? '已启用' : '已停用'}>
                  {skill.enabled ? <Check size={15} aria-hidden="true" /> : '已停用'}
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>
    )
  }

  const selectedDoc = selected ? getSkillDoc(selected) : null

  return (
    <main className="main-panel skills-page">
      <div className="skills-page__content">
        <header className="skills-header">
          <div className="skills-header__title">
            <h1>技能</h1>
            <p>通过任务专用技能扩展 Codex</p>
          </div>
          <div className="skills-header__actions">
            <div className="skills-search" role="search" aria-label="技能目录">
              <Search size={15} aria-hidden="true" />
              <input
                type="search"
                aria-label="搜索技能"
                placeholder="搜索技能"
                value={query}
                ref={searchRef}
                onChange={(event) => setQuery(event.currentTarget.value)}
              />
              {query && (
                <button type="button" className="skills-search__clear" aria-label="清空搜索" title="清空搜索" onClick={clearSearch}>
                  <X size={13} aria-hidden="true" />
                </button>
              )}
            </div>
            <button
              type="button"
              className={`entry-icon-button skills-action-circle${refreshing ? ' is-spinning' : ''}`}
              aria-label="刷新技能目录"
              title="刷新技能目录"
              disabled={refreshing}
              onClick={() => {
                setRefreshed(false)
                setRefreshing(true)
              }}
            >
              <RotateCw size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="entry-icon-button skills-action-circle"
              aria-label="技能设置"
              title="技能设置"
              onClick={onOpenSettings}
            >
              <Settings size={16} aria-hidden="true" />
            </button>
            <details
              className="skills-add"
              ref={addRef}
              onBlur={(event) => {
                if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false
              }}
              onKeyDown={(event) => {
                if (event.key !== 'Escape' || !event.currentTarget.open) return
                event.preventDefault()
                event.currentTarget.open = false
                event.currentTarget.querySelector('summary')?.focus()
              }}
            >
              <summary className="skills-add__trigger" aria-label="添加技能">
                添加 <ChevronDown size={14} aria-hidden="true" />
              </summary>
              <div className="skills-add__actions popover-card">
                <button type="button" onClick={() => launchEditor('create')}>
                  <Layers size={16} aria-hidden="true" />
                  <span>创建技能</span>
                </button>
                <button type="button" onClick={() => launchEditor('record')}>
                  <CircleDot size={16} aria-hidden="true" />
                  <span>录制技能</span>
                </button>
              </div>
            </details>
          </div>
        </header>
        <div className="skills-page__feedback" role="status">
          {refreshing ? '正在刷新技能目录…' : refreshed ? '技能目录已刷新。' : null}
        </div>
        {searchResults ? (
          <section className="skills-section skills-section--search" aria-label="技能搜索结果">
            {searchResults.length ? (
              renderList(searchResults)
            ) : (
              <div className="skills-empty-row" role="status">
                <p className="skills-empty">找不到技能。</p>
                <button type="button" className="skills-empty-clear" onClick={clearSearch}>清空搜索</button>
              </div>
            )}
          </section>
        ) : (
          <>
            <section className="skills-section" aria-labelledby="skills-installed-title">
              <div className="skills-section__header">
                <h2 id="skills-installed-title">已安装</h2>
              </div>
              <div id="skills-installed-list">
                {installed.length ? renderList(showAll ? installed : installed.slice(0, 6)) : <p className="skills-empty">暂无已安装技能。</p>}
              </div>
              {installed.length > 6 && (
                <button
                  className="skills-more-link"
                  type="button"
                  aria-expanded={showAll}
                  aria-controls="skills-installed-list"
                  onClick={() => setShowAll((value) => !value)}
                >
                  {showAll ? '收起' : `查看全部（另有 ${installed.length - 6} 项）`}
                </button>
              )}
            </section>
            <section className="skills-section" aria-labelledby="skills-catalogue-title">
              <h2 id="skills-catalogue-title" className="skills-catalogue-heading">技能目录</h2>
              <div className="skills-sources" role="group" aria-label="技能来源">
                {sources.map((entry) => (
                  <button
                    type="button"
                    className="skills-source"
                    key={entry.id}
                    aria-pressed={source === entry.id}
                    onClick={() => setSource(entry.id)}
                  >
                    {entry.label}
                  </button>
                ))}
              </div>
              {itemsInScope.length ? renderList(itemsInScope) : <p className="skills-empty">此来源暂无技能。</p>}
            </section>
          </>
        )}
      </div>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelectedId(null)}
        className="demo-skill-modal demo-skill-modal--detail"
        labelledBy="demo-skill-title"
      >
        {selected && selectedDoc && (
          <article className="demo-skill-dialog demo-skill-detail">
            <div className="skill-detail__topbar">
              <div className="skill-detail__icon">
                <SkillGradientIcon name={selected.name} id={selected.id} size={36} />
              </div>
              <div className="skill-detail__top-actions">
                <CodexSwitch
                  ariaLabel="启用技能"
                  checked={selected.installed ? selected.enabled : false}
                  onChange={(next) => {
                    if (!selected.installed) {
                      workspace.setInstalled(selected.id, true)
                      onAction(`已安装并启用「${selected.name}」`)
                    } else {
                      workspace.setEnabled(selected.id, next)
                      onAction(`${selected.name}：${next ? '已启用' : '已停用'}`)
                    }
                  }}
                />
                <div className="skill-detail__more-wrap">
                  <button
                    type="button"
                    className="entry-icon-button"
                    aria-label="技能更多操作"
                    aria-expanded={detailMenuOpen}
                    onClick={() => setDetailMenuOpen((open) => !open)}
                  >
                    <MoreHorizontal size={17} aria-hidden="true" />
                  </button>
                  {detailMenuOpen && (
                    <>
                      <button type="button" className="header-menu-scrim" aria-label="关闭菜单" onClick={() => setDetailMenuOpen(false)} />
                      <div className="skill-detail__menu popover-card" role="menu">
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setDetailMenuOpen(false)
                            void copyMarkdown(selected)
                          }}
                        >
                          <Copy size={14} aria-hidden="true" />
                          <span>复制 Markdown</span>
                        </button>
                      </div>
                    </>
                  )}
                </div>
                <button
                  type="button"
                  className="entry-icon-button"
                  aria-label="关闭技能详情"
                  onClick={() => setSelectedId(null)}
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>
            </div>

            <header className="skill-detail__header">
              <div className="skill-detail__title-row">
                <h1 id="demo-skill-title">{selected.name}</h1>
                <span className="skill-detail__badge">Skill</span>
              </div>
              <p>{selected.description}</p>
            </header>

            <div className="skill-detail__doc-card">
              <p className="skill-detail__intro">
                {selectedDoc.introBefore} <code className="skill-detail__code">{selectedDoc.codeRef}</code> {selectedDoc.introAfter}
              </p>
              <h2 className="skill-detail__section-title">{selectedDoc.sectionTitle}</h2>
              <div className="skill-detail__table-wrap">
                <table className="skill-detail__table">
                  <thead>
                    <tr>
                      <th scope="col">何时使用</th>
                      <th scope="col">所需工具</th>
                      <th scope="col">路径/模式</th>
                      <th scope="col">使用说明</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedDoc.rows.map((row, index) => (
                      <tr key={index}>
                        <td>{row.when}</td>
                        <td><code className="skill-detail__code">{row.tool}</code></td>
                        <td><code className="skill-detail__code">{row.pattern}</code></td>
                        <td>{row.why}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="skill-detail__steps">
                <h3>使用步骤</h3>
                <ol>
                  {selected.steps.map((step, index) => (
                    <li key={index}>{step}</li>
                  ))}
                </ol>
              </div>
            </div>

            <footer className="skill-detail__footer">
              <button
                type="button"
                className={selected.installed ? 'skill-detail__uninstall-pill' : 'skill-detail__install-pill'}
                onClick={() => {
                  const nextInstalled = !selected.installed
                  workspace.setInstalled(selected.id, nextInstalled)
                  onAction(nextInstalled ? `已安装技能「${selected.name}」` : `已卸载技能「${selected.name}」`)
                }}
              >
                {selected.installed ? '卸载' : '安装'}
              </button>
              <button
                type="button"
                className="skill-detail__try-pill"
                disabled={selected.installed && !selected.enabled}
                onClick={() => {
                  if (!selected.installed) {
                    workspace.setInstalled(selected.id, true)
                  }
                  setSelectedId(null)
                  onTry(selected.name)
                }}
              >
                <CircleDot size={15} aria-hidden="true" />
                <span>立即试用</span>
              </button>
            </footer>
          </article>
        )}
      </Modal>

      <Modal
        open={addMode !== null}
        onClose={() => setAddMode(null)}
        className="demo-skill-modal demo-skill-modal--editor"
        labelledBy="demo-skill-editor-title"
      >
        {addMode && (
          <SkillEditor
            mode={addMode}
            onClose={() => setAddMode(null)}
            onSave={(name, description, steps) => {
              workspace.create(name, description, steps)
              setSource('personal')
              setQuery('')
              setAddMode(null)
              onAction('技能已保存到本次演示会话')
            }}
          />
        )}
      </Modal>
    </main>
  )
}

function SkillEditor({ mode, onClose, onSave }: { mode: AddSkillMode; onClose: () => void; onSave: (name: string, description: string, steps: string[]) => void }) {
  const id = useId()
  const nameRef = useRef<HTMLInputElement>(null)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [steps, setSteps] = useState('')
  const entries = steps.split('\n').map((step) => step.trim()).filter(Boolean)
  const canSave = Boolean(name.trim() && description.trim() && entries.length)

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => nameRef.current?.focus())
    return () => window.cancelAnimationFrame(frame)
  }, [])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (canSave) onSave(name.trim(), description.trim(), entries)
  }

  return (
    <form className="demo-skill-dialog demo-skill-editor" onSubmit={submit} aria-labelledby="demo-skill-editor-title">
      <header>
        <h1 id="demo-skill-editor-title">{mode === 'record' ? '录制技能' : '创建技能'}</h1>
        <button type="button" className="entry-icon-button" aria-label="关闭技能表单" onClick={onClose}>
          <X size={18} aria-hidden="true" />
        </button>
      </header>
      {mode === 'record' && <p>输入要记录的步骤，生成一项演示技能。</p>}
      <label htmlFor={`${id}-name`}>技能名称</label>
      <input id={`${id}-name`} ref={nameRef} required maxLength={80} value={name} onChange={(event) => setName(event.currentTarget.value)} />
      <label htmlFor={`${id}-description`}>说明</label>
      <input id={`${id}-description`} required maxLength={160} value={description} onChange={(event) => setDescription(event.currentTarget.value)} />
      <label htmlFor={`${id}-steps`}>步骤（每行一项）</label>
      <textarea id={`${id}-steps`} required rows={4} value={steps} onChange={(event) => setSteps(event.currentTarget.value)} />
      <footer>
        <button type="button" className="skills-button" onClick={onClose}>取消</button>
        <button type="submit" className="skills-button skills-button--primary" disabled={!canSave}>保存演示技能</button>
      </footer>
    </form>
  )
}
