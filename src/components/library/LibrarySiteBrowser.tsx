import { useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowRight, Globe2, Lock, MoreHorizontal, PanelRight, RotateCw, Sparkles } from 'lucide-react'
import type { LibraryDraft, LibraryItem } from '../../lib/library-workspace'
import { LibraryDetailComposer } from './LibraryDetailComposer'

interface LibrarySiteBrowserProps {
  doc: LibraryItem
  draft: Extract<LibraryDraft, { kind: 'site' }>
  onBack: () => void
  onEdit: (title: string, draft: LibraryDraft) => void
  onContinueInChat?: (prompt: string) => void
  onAction?: (message: string) => void
}

/**
 * Embedded site browser matching native Codex site detail view:
 * 44px browser bar (Back/Forward/Reload, "询问 ChatGPT", URL bar, site info), live interactive demo canvas, and bottom composer.
 */
export function LibrarySiteBrowser({
  doc,
  draft,
  onBack,
  onEdit,
  onContinueInChat,
  onAction,
}: LibrarySiteBrowserProps) {
  const [urlInput, setUrlInput] = useState(draft.url)
  const [seedPrompt, setSeedPrompt] = useState('')
  const [waveKind, setWaveKind] = useState<'sine' | 'square' | 'saw'>('sine')
  const [freqHz, setFreqHz] = useState(440)
  const [accentHex, setAccentHex] = useState('#2563eb')
  const [reloadTick, setReloadTick] = useState(0)

  function handleUrlSubmit(event: FormEvent) {
    event.preventDefault()
    const nextUrl = urlInput.trim()
    if (!nextUrl) return
    onEdit(doc.title, { ...draft, url: nextUrl })
    onAction?.(`已导航至：${nextUrl}`)
  }

  return (
    <section className="lib-detail-shell" aria-label="内嵌站点浏览器">
      <header className="lib-site-chrome" aria-label="浏览器地址栏">
        <button type="button" className="entry-icon-button" aria-label="返回资料列表" onClick={onBack}>
          <ArrowLeft size={16} strokeWidth={1.7} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="entry-icon-button"
          aria-label="后退"
          onClick={() => onAction?.('已返回上一预览记录')}
        >
          <ArrowLeft size={15} strokeWidth={1.6} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="entry-icon-button"
          aria-label="前进"
          onClick={() => onAction?.('已在最新预览页')}
        >
          <ArrowRight size={15} strokeWidth={1.6} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="entry-icon-button"
          aria-label="刷新页面"
          onClick={() => {
            setReloadTick((v) => v + 1)
            onAction?.('已刷新站点预览')
          }}
        >
          <RotateCw size={14} strokeWidth={1.7} aria-hidden="true" />
        </button>

        <button
          type="button"
          className="lib-site-ask-btn"
          onClick={() => setSeedPrompt(`分析「${doc.title}」的页面交互与可改进点`)}
        >
          <Sparkles size={14} strokeWidth={1.7} aria-hidden="true" />
          <span>询问 ChatGPT</span>
        </button>

        <form className="lib-site-url-form" onSubmit={handleUrlSubmit}>
          <input
            type="text"
            className="lib-site-url-input"
            value={urlInput}
            aria-label="站点地址"
            onChange={(event) => setUrlInput(event.currentTarget.value)}
          />
        </form>

        <button
          type="button"
          className="entry-icon-button"
          aria-label="站点安全与状态"
          onClick={() => onAction?.(`${doc.title} · ${doc.meta}（本地模拟沙盒）`)}
        >
          <Lock size={14} strokeWidth={1.7} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="entry-icon-button"
          aria-label="站点更多选项"
          onClick={() => {
            navigator.clipboard?.writeText(draft.url).catch(() => {})
            onAction?.(`已复制站点地址：${draft.url}`)
          }}
        >
          <MoreHorizontal size={15} strokeWidth={1.7} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="entry-icon-button"
          aria-label="切换右侧标签页"
          onClick={() => onAction?.(`已在站点模式查看「${doc.title}」`)}
        >
          <PanelRight size={15} strokeWidth={1.7} aria-hidden="true" />
        </button>
      </header>

      <div className="lib-site-viewport" key={reloadTick}>
        <div className="lib-site-app-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#94a3b8', marginBottom: 6 }}>
                <Globe2 size={14} aria-hidden="true" />
                <span>{draft.url}</span>
                <span>·</span>
                <span>{doc.meta}</span>
              </div>
              <h1 style={{ margin: 0, fontSize: 26, fontWeight: 650, color: '#ffffff' }}>{doc.title}</h1>
            </div>
            <span style={{ padding: '4px 10px', borderRadius: 999, background: 'rgba(59,130,246,0.18)', color: '#93c5fd', fontSize: 12 }}>
              沙盒运行中
            </span>
          </div>

          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, color: '#cbd5e1' }}>
            {draft.description}
          </p>

          {draft.appKind === 'palette' ? (
            <div style={{ display: 'grid', gap: 14 }}>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {['#2563eb', '#10b981', '#f97316', '#8b5cf6', '#ef4444'].map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setAccentHex(hex)}
                    style={{
                      height: 32,
                      padding: '0 12px',
                      borderRadius: 999,
                      border: accentHex === hex ? '2px solid #ffffff' : '1px solid rgba(255,255,255,0.2)',
                      background: hex,
                      color: '#ffffff',
                      fontSize: 12,
                      fontWeight: 600,
                    }}
                  >
                    {hex}
                  </button>
                ))}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 12 }}>
                <div style={{ padding: 16, borderRadius: 12, background: accentHex, color: '#ffffff' }}>
                  <strong style={{ display: 'block', fontSize: 14 }}>主色卡片示例</strong>
                  <small style={{ opacity: 0.88 }}>对比度：AA 正常文本通过</small>
                </div>
                <div style={{ padding: 16, borderRadius: 12, background: '#ffffff', color: '#18181b' }}>
                  <strong style={{ display: 'block', fontSize: 14 }}>浅色背景基线</strong>
                  <small style={{ color: '#52525b' }}>中性灰度 #18181B / #FFFFFF</small>
                </div>
                <div style={{ padding: 16, borderRadius: 12, background: '#232734', color: '#e2e8f0' }}>
                  <strong style={{ display: 'block', fontSize: 14 }}>深色容器表面</strong>
                  <small style={{ color: '#94a3b8' }}>对比度：11.4:1</small>
                </div>
              </div>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                {(['sine', 'square', 'saw'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setWaveKind(mode)}
                    style={{
                      height: 30,
                      padding: '0 12px',
                      borderRadius: 999,
                      background: waveKind === mode ? '#3b82f6' : 'rgba(255,255,255,0.08)',
                      color: '#ffffff',
                      fontSize: 12,
                    }}
                  >
                    {mode === 'sine' ? '正弦波' : mode === 'square' ? '方波' : '锯齿波'}
                  </button>
                ))}
                {[220, 440, 660, 880].map((hz) => (
                  <button
                    key={hz}
                    type="button"
                    onClick={() => setFreqHz(hz)}
                    style={{
                      height: 30,
                      padding: '0 10px',
                      borderRadius: 999,
                      background: freqHz === hz ? 'rgba(16,185,129,0.28)' : 'rgba(255,255,255,0.06)',
                      color: freqHz === hz ? '#6ee7b7' : '#cbd5e1',
                      fontSize: 12,
                    }}
                  >
                    {hz} Hz
                  </button>
                ))}
              </div>
              <div style={{ padding: 16, borderRadius: 12, background: '#0b0e14', border: '1px solid rgba(255,255,255,0.08)' }}>
                <svg viewBox="0 0 800 160" width="100%" height="160" aria-hidden="true">
                  <line x1="0" y1="80" x2="800" y2="80" stroke="rgba(255,255,255,0.12)" strokeDasharray="4 4" />
                  <path
                    d={
                      waveKind === 'sine'
                        ? 'M0 80 Q 50 16, 100 80 T 200 80 T 300 80 T 400 80 T 500 80 T 600 80 T 700 80 T 800 80'
                        : waveKind === 'square'
                          ? 'M0 30 H100 V130 H200 V30 H300 V130 H400 V30 H500 V130 H600 V30 H700 V130 H800'
                          : 'M0 128 L133 32 V128 L266 32 V128 L400 32 V128 L533 32 V128 L666 32 V128 L800 32'
                    }
                    fill="none"
                    stroke="#60a5fa"
                    strokeWidth="3"
                  />
                </svg>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#94a3b8' }}>
                  <span>当前波形：{waveKind}</span>
                  <span>采样基频：{freqHz} Hz · 输出增益 0.82</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <LibraryDetailComposer
        contextTitle={doc.title}
        contextKindLabel="站点"
        seedPrompt={seedPrompt}
        onSeedConsumed={() => setSeedPrompt('')}
        onContinueInChat={onContinueInChat}
        onAction={onAction}
      />
    </section>
  )
}
