import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, ChevronLeft, ChevronRight, FilePlus2, Home, Mic, MoreHorizontal, Plus, Search, ShieldCheck, UserRound } from 'lucide-react'
import { type HealthWorkspace } from '../hooks/useDemoHealth'
import { CodexSelect } from './CodexControls'
import { Modal } from './Modal'
import './health-workspace.css'

export { useDemoHealth, type HealthTopic, type HealthView, type HealthWorkspace } from '../hooks/useDemoHealth'

export function HealthSidebar({ workspace, onAction: _onAction }: { workspace: HealthWorkspace; onAction?: (message: string) => void }) {
  const moreRef = useRef<HTMLDetailsElement>(null)
  const nav = [
    { id: 'home' as const, label: '首页', icon: <Home size={16} aria-hidden="true" /> },
    { id: 'records' as const, label: '记录', icon: <FilePlus2 size={16} aria-hidden="true" /> },
    { id: 'account' as const, label: '账户', icon: <UserRound size={16} aria-hidden="true" /> },
  ]
  return (
    <aside className="entry-sidebar health-sidebar" aria-label="健康导航">
      <div className="entry-sidebar__inner">
        <header className="health-sidebar__header"><h2>健康</h2><details className="health-more" ref={moreRef} onKeyDown={(event) => {
          if (event.key !== 'Escape' || !event.currentTarget.open) return
          event.preventDefault()
          event.currentTarget.open = false
          event.currentTarget.querySelector('summary')?.focus()
        }} onBlur={(event) => {
          if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false
        }}>
          <summary className="entry-icon-button" aria-label="更多" title="健康选项"><MoreHorizontal size={18} aria-hidden="true" /></summary>
          <div className="health-more__menu" role="menu">
            {['当前病症', '当前用药', '家族病史', '帮助中心'].map((item) => <button type="button" role="menuitem" key={item} onClick={() => { if (moreRef.current) moreRef.current.open = false; window.dispatchEvent(new CustomEvent('codex:health-profile', { detail: item })) }}>{item}</button>)}
          </div>
        </details></header>
        <div className="entry-sidebar__scroll">
          {nav.map((item) => <button type="button" key={item.id} className={`entry-nav-row${workspace.view === item.id ? ' is-active' : ''}`} aria-current={workspace.view === item.id ? 'page' : undefined} onClick={() => workspace.setView(item.id)}><span className="entry-nav-row__icon">{item.icon}</span><span className="entry-nav-row__label">{item.label}</span></button>)}
          <div className="sidebar-section-label sidebar-section-label--entry">最近</div>
          <button type="button" className="health-recent-row" onClick={() => workspace.setView('records')}>制定健身计划</button>
        </div>
      </div>
    </aside>
  )
}

export function HealthPage({ workspace, onAction }: { workspace: HealthWorkspace; onAction?: (message: string) => void }) {
  const selected = workspace.selected
  const [profileSection, setProfileSection] = useState<string | null>(null)
  const [profileNotes, setProfileNotes] = useState<Record<string, string>>({
    当前病症: '轻度季节性鼻炎 · 偶发运动后肌肉疲劳',
    当前用药: '日常复合维生素 · 暂时无处方持续用药',
    家族病史: '无重大遗传慢性病记录（演示档案）',
    帮助中心: '健康空间仅作结构与症状整理，不构成医疗诊断或处方建议。',
  })

  useEffect(() => {
    const onOpenProfile = (event: Event) => {
      setProfileSection((event as CustomEvent<string>).detail)
    }
    window.addEventListener('codex:health-profile', onOpenProfile)
    return () => window.removeEventListener('codex:health-profile', onOpenProfile)
  }, [])

  return (
    <main className="main-panel health-page health-demo-page">
      {workspace.view === 'home' && <HomeHealth workspace={workspace} onAction={onAction} />}
      {workspace.view === 'records' && <RecordsHealth workspace={workspace} onAction={onAction} />}
      {workspace.view === 'account' && <AccountHealth workspace={workspace} onAction={onAction} />}
      <ConnectDialog workspace={workspace} onAction={onAction} />
      <Modal open={Boolean(profileSection)} onClose={() => setProfileSection(null)} className="health-topic-modal" labelledBy="health-profile-title">
        {profileSection && (
          <div className="health-topic-detail">
            <header>
              <div>
                <h1 id="health-profile-title">{profileSection}</h1>
                <p>本地健康档案（仅保存于当前演示会话）</p>
              </div>
              <button type="button" className="entry-icon-button" aria-label="关闭档案弹窗" onClick={() => setProfileSection(null)}>×</button>
            </header>
            <textarea
              className="health-profile-textarea"
              rows={4}
              value={profileNotes[profileSection] ?? ''}
              onChange={(event) => {
                const next = event.currentTarget.value
                setProfileNotes((prev) => ({ ...prev, [profileSection]: next }))
              }}
              aria-label={`${profileSection} 内容`}
            />
            <footer>
              <button type="button" className="settings-secondary-button" onClick={() => setProfileSection(null)}>关闭</button>
              <button
                type="button"
                className="health-primary"
                onClick={() => {
                  onAction?.(`已保存「${profileSection}」档案说明`)
                  setProfileSection(null)
                }}
              >
                保存备注
              </button>
            </footer>
          </div>
        )}
      </Modal>
      <Modal open={Boolean(workspace.selected)} onClose={() => workspace.setSelected(null)} className="health-topic-modal" labelledBy="health-topic-title">
        {selected && <article className="health-topic-detail"><header><span aria-hidden="true">{selected.icon}</span><div><h1 id="health-topic-title">{selected.title}</h1><p>{selected.description}</p></div><button type="button" className="entry-icon-button" aria-label="关闭健康主题" onClick={() => workspace.setSelected(null)}>×</button></header><p>{selected.detail}</p><footer><button type="button" className="settings-secondary-button" onClick={() => workspace.setSelected(null)}>关闭</button><button type="button" className="health-primary" onClick={() => { workspace.setView('records'); workspace.setSelected(null); workspace.setMessage(`请帮我了解「${selected.title}」。`); onAction?.('已加入健康咨询草稿') }}>开始咨询</button></footer></article>}
      </Modal>
    </main>
  )
}

function HomeHealth({ workspace, onAction }: { workspace: HealthWorkspace; onAction?: (message: string) => void }) {
  const sparkPoints = [14, 18, 12, 22, 16, 26, 20, 28, 24, 30, 22, 34, 27, 36]
  return (
    <div className="health-demo-content">
      <div className="health-demo-scroll">
        <div className="health-demo-column">
          <header className="health-demo-title"><h1>首页</h1></header>
          <div className="health-topic-row" aria-label="健康主题">
            {workspace.topics.map((topic) => <button type="button" className="health-topic-card" key={topic.title} onClick={() => workspace.setSelected(topic)}><span className="health-topic-card__icon" aria-hidden="true">{topic.icon}</span><strong>{topic.title}</strong><p>{topic.description}</p></button>)}
            <button type="button" className="health-next" aria-label="下一页" disabled={workspace.page >= workspace.pageCount - 1} onClick={() => workspace.setPage(Math.min(workspace.page + 1, workspace.pageCount - 1))}><ChevronRight size={17} aria-hidden="true" /></button>
            {workspace.page > 0 && <button type="button" className="health-prev" aria-label="上一页" onClick={() => workspace.setPage(Math.max(workspace.page - 1, 0))}><ChevronLeft size={17} aria-hidden="true" /></button>}
          </div>
          <section className="health-summary-card" aria-label="其他健康指标">
            <div className="health-summary-card__head">
              <div>
                <h2>其他</h2>
                <p>Basal energy burned · <strong>132.2 kcal</strong> · 今天</p>
              </div>
              <button type="button" className="health-primary health-summary-card__connect" onClick={() => workspace.setConnectOpen(true)}>
                {workspace.connected ? '管理连接' : '连接'}
              </button>
            </div>
            <div className="health-summary-card__chart" aria-hidden="true">
              <svg viewBox="0 0 280 44" preserveAspectRatio="none" className="health-sparkline">
                <polyline
                  fill="none"
                  stroke="#007af9"
                  strokeOpacity="0.35"
                  strokeWidth="1.5"
                  points={sparkPoints.map((v, i) => `${10 + i * 20},${42 - v}`).join(' ')}
                />
                {sparkPoints.map((v, i) => (
                  <circle key={i} cx={10 + i * 20} cy={42 - v} r="3" fill="#007af9" />
                ))}
              </svg>
            </div>
          </section>
          <section className="health-connect-card"><span className="health-connect-card__icon" aria-hidden="true">📊</span><strong>{workspace.connected ? '健康数据已连接' : '获取你的健康数据'}<br /><small>{workspace.connected ? '仅显示本次演示会话中的连接状态' : '量身定制的个人洞察'}</small></strong><button type="button" className="health-primary" onClick={() => workspace.setConnectOpen(true)}>{workspace.connected ? '管理连接' : '连接'}</button></section>
        </div>
      </div>
      <footer className="health-demo-footer">
        <div className="health-demo-disclaimer">ChatGPT 可能会出错，不能用于诊断或治疗。如需医疗建议，请咨询医生。</div>
        <HealthComposer workspace={workspace} onAction={onAction} />
      </footer>
    </div>
  )
}

function RecordsHealth({ workspace, onAction }: { workspace: HealthWorkspace; onAction?: (message: string) => void }) {
  const [openedRecord, setOpenedRecord] = useState<string | null>(null)
  return (
    <div className="health-demo-content">
      <div className="health-demo-scroll">
        <div className="health-demo-column">
          <header className="health-demo-title"><h1>记录</h1></header>
          <section className="health-records-empty">
            <FilePlus2 size={30} aria-hidden="true" />
            <h2>记录你的健康</h2>
            <p>连接健康数据后，可以从记录开始整理你的问题。</p>
            <button type="button" className="health-primary" onClick={() => workspace.setConnectOpen(true)}>连接</button>
          </section>
          {workspace.records.length > 0 && (
            <section className="health-record-list">
              <h2>本次演示记录</h2>
              {workspace.records.map((record, index) => (
                <button
                  type="button"
                  key={index}
                  className={openedRecord === record ? 'is-selected' : undefined}
                  onClick={() => {
                    setOpenedRecord((cur) => (cur === record ? null : record))
                    onAction?.(`已打开健康记录：${record}`)
                  }}
                >
                  {record}
                </button>
              ))}
            </section>
          )}
          {openedRecord && (
            <article className="health-record-thread">
              <header>
                <strong>健康整理：{openedRecord}</strong>
                <button type="button" onClick={() => setOpenedRecord(null)}>收起</button>
              </header>
              <p><strong>建议要点：</strong>结合近期作息、运动强度与症状出现时间，把要向医生确认的核心问题列成 3 条清淡清单。</p>
              <button
                type="button"
                className="settings-secondary-button"
                onClick={() => workspace.setMessage(`基于「${openedRecord}」补充一份就医提问清单。`)}
              >
                继续追问该记录
              </button>
            </article>
          )}
        </div>
      </div>
      <footer className="health-demo-footer">
        <div className="health-demo-disclaimer">ChatGPT 可能会出错，不能用于诊断或治疗。如需医疗建议，请咨询医生。</div>
        <HealthComposer workspace={workspace} onAction={onAction} />
      </footer>
    </div>
  )
}

function AccountHealth({ workspace }: { workspace: HealthWorkspace; onAction?: (message: string) => void }) {
  return (
    <div className="health-demo-content">
      <div className="health-demo-scroll">
        <div className="health-demo-column">
          <header className="health-demo-title"><h1>账户</h1></header>
          <section className="health-account-card"><ShieldCheck size={22} aria-hidden="true" /><div><strong>健康数据</strong><p>{workspace.connected ? '已连接一个演示数据来源。' : '尚未连接健康数据。'}</p></div><button type="button" className="health-primary" onClick={() => workspace.setConnectOpen(true)}>{workspace.connected ? '管理连接' : '连接'}</button></section>
          <section className="health-account-card"><UserRound size={22} aria-hidden="true" /><div><strong>个人信息</strong><p>演示账户资料仅保存在当前页面。</p></div><button type="button" className="settings-secondary-button" onClick={() => workspace.setView('records')}>查看记录</button></section>
          <section className="health-account-card"><FilePlus2 size={22} aria-hidden="true" /><div><strong>健康隐私</strong><p>健康数据不会被发送到外部服务。</p></div></section>
        </div>
      </div>
    </div>
  )
}

function HealthComposer({ workspace, onAction }: { workspace: HealthWorkspace; onAction?: (message: string) => void }) {
  const [effort, setEffort] = useState<'max' | 'high' | 'medium' | 'low'>('max')
  const [dictating, setDictating] = useState(false)
  return (
    <div className="health-composer">
      <button type="button" className="health-composer__plus" aria-label="添加文件等内容" onClick={() => workspace.fileInput.current?.click()}><Plus size={18} aria-hidden="true" /></button>
      <input type="file" hidden ref={workspace.fileInput} multiple onChange={(event) => { const names = Array.from(event.currentTarget.files ?? []).map((file) => file.name); workspace.setAttachments((current) => [...current, ...names]); onAction?.(names.length ? `已添加 ${names.length} 个附件` : '未选择文件') }} />
      <input value={workspace.message} onChange={(event) => workspace.setMessage(event.currentTarget.value)} placeholder="询问 ChatGPT" aria-label="询问 ChatGPT" onKeyDown={(event) => { if (event.key === 'Enter' && workspace.message.trim()) { event.preventDefault(); workspace.send(); onAction?.('已发送健康问题') } }} />
      <CodexSelect
        ariaLabel="健康推理深度"
        variant="ghost"
        value={effort}
        onChange={(next) => {
          setEffort(next)
          onAction?.(`健康推理强度已调整为：${next === 'max' ? '极高' : next === 'high' ? '高' : next === 'medium' ? '中' : '低'}`)
        }}
        options={[
          { value: 'max', label: '极高' },
          { value: 'high', label: '高' },
          { value: 'medium', label: '中' },
          { value: 'low', label: '低' },
        ]}
      />
      <button
        type="button"
        className={`health-composer__mic${dictating ? ' is-recording' : ''}`}
        aria-label={dictating ? '停止听写并插入' : '听写'}
        aria-pressed={dictating}
        onClick={() => {
          if (dictating) {
            workspace.setMessage(workspace.message ? `${workspace.message} 最近连续熬夜后心率偏高，需要检查哪些指标？` : '最近连续熬夜后心率偏高，去医院前应该记录哪些指标？')
            setDictating(false)
            onAction?.('已插入健康语音听写内容')
          } else {
            setDictating(true)
            onAction?.('正在听写，再次点击麦克风完成插入')
          }
        }}
      >
        <Mic size={16} aria-hidden="true" />
      </button>
      <button type="button" className="health-composer__send" aria-label="发送" disabled={!workspace.message.trim()} onClick={() => { workspace.send(); onAction?.('已发送健康问题') }}><ArrowUpRight size={15} aria-hidden="true" /></button>
      {workspace.attachments.length > 0 && <div className="health-attachments">{workspace.attachments.map((name, index) => <span key={`${name}-${index}`}>{name}</span>)}</div>}
    </div>
  )
}

function ConnectDialog({ workspace, onAction }: { workspace: HealthWorkspace; onAction?: (message: string) => void }) {
  const [query, setQuery] = useState('')
  const [providers] = useState(['Apple 健康', 'Function Health', 'One Medical', 'Cedars-Sinai', 'UCLA Medical Center', 'UC San Diego', 'Rush University Medical Center', 'City of Hope', 'Hoag', 'MemorialCare'])
  const inputRef = useRef<HTMLInputElement>(null)
  useEffect(() => { if (workspace.connectOpen) window.requestAnimationFrame(() => inputRef.current?.focus()) }, [workspace.connectOpen])
  const filtered = providers.filter((item) => item.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()))
  return (
    <Modal open={workspace.connectOpen} onClose={() => workspace.setConnectOpen(false)} className="health-connect-modal" labelledBy="health-connect-title">
      <section className="health-connect-dialog">
        <header><h1 id="health-connect-title">关联你的健康记录</h1><button type="button" className="entry-icon-button" aria-label="关闭连接" onClick={() => workspace.setConnectOpen(false)}>×</button></header>
        <label className="health-connect-search"><Search size={16} aria-hidden="true" /><input ref={inputRef} type="search" aria-label="搜索健康数据来源" placeholder="搜索健康数据来源" value={query} onChange={(event) => setQuery(event.currentTarget.value)} /></label>
        <div className="health-provider-list">{filtered.map((provider) => <div className="health-provider" key={provider}><span>{provider}</span><button type="button" className="health-primary" onClick={() => { workspace.setConnected(true); workspace.setConnectOpen(false); onAction?.(`已连接演示健康来源：${provider}`) }}>连接</button></div>)}{!filtered.length && <p role="status">找不到匹配的健康数据来源。</p>}</div>
        <p className="health-connect-note">这是本地演示。不会打开真实授权，也不会读取健康记录。</p>
        <footer><button type="button" className="settings-secondary-button" onClick={() => workspace.setConnectOpen(false)}>取消</button></footer>
      </section>
    </Modal>
  )
}
