import { useId, useState } from 'react'
import { ChevronRight, MoreHorizontal, Plus } from 'lucide-react'
import type { PluginItem } from '../../lib/entries'
import './settings-overrides.css'

export interface AppDetailMetadata {
  connectedDate: string
  category: string
  developer: string
  version: string
  website: string
  privacyPolicy: string
  termsOfService: string
  supportedAuth: string
  usedAuth: string
}

interface ConnectedAccount {
  id: string
  email: string
  role: string
  color: string
  initial: string
}

const APP_METADATA_BY_ID: Record<string, Partial<AppDetailMetadata>> = {
  gmail: {
    connectedDate: '2026年11月20日',
    category: '效率',
    developer: 'OpenAI',
    version: '0.1.10',
    website: 'https://www.google.com/',
  },
  'app-mail': {
    connectedDate: '2026年11月20日',
    category: '效率',
    developer: 'OpenAI',
    version: '0.1.10',
    website: 'https://www.google.com/',
  },
  gdrive: {
    connectedDate: '2026年11月18日',
    category: '文档与存储',
    developer: 'OpenAI',
    version: '0.2.4',
    website: 'https://drive.google.com/',
  },
  gcal: {
    connectedDate: '2026年11月18日',
    category: '日程效率',
    developer: 'OpenAI',
    version: '0.1.8',
    website: 'https://calendar.google.com/',
  },
  'app-calendar': {
    connectedDate: '2026年11月18日',
    category: '日程效率',
    developer: 'OpenAI',
    version: '0.1.8',
    website: 'https://calendar.google.com/',
  },
  github: {
    connectedDate: '2026年10月14日',
    category: '开发工具',
    developer: 'GitHub',
    version: '1.4.2',
    website: 'https://github.com/',
  },
}

function getMetadataForApp(app: PluginItem): AppDetailMetadata {
  const key = app.id.toLowerCase()
  const byName = app.name.toLowerCase()
  const override =
    APP_METADATA_BY_ID[key] ??
    (byName.includes('gmail')
      ? APP_METADATA_BY_ID.gmail
      : byName.includes('drive')
        ? APP_METADATA_BY_ID.gdrive
        : byName.includes('calendar') || byName.includes('日历')
          ? APP_METADATA_BY_ID.gcal
          : byName.includes('github')
            ? APP_METADATA_BY_ID.github
            : undefined)

  return {
    connectedDate: override?.connectedDate ?? '2026年11月20日',
    category: override?.category ?? '效率',
    developer: override?.developer ?? 'OpenAI',
    version: override?.version ?? '0.1.10',
    website: override?.website ?? 'https://www.google.com/',
    privacyPolicy: '查看隐私政策',
    termsOfService: '查看条款',
    supportedAuth: 'OAuth',
    usedAuth: 'OAuth',
  }
}

/**
 * Renders crisp colorful SVG brand icons for plugins and connected apps.
 */
export function PluginBrandIcon({
  id,
  name,
  color,
  letter,
  size = 32,
}: {
  id: string
  name: string
  color: string
  letter: string
  size?: number
}) {
  const uid = useId().replace(/:/g, '')
  const normalized = `${id} ${name}`.toLowerCase()
  const radius = size >= 48 ? 14 : 8
  const cardClass = `plugin-brand-icon${size >= 48 ? ' plugin-brand-icon--lg' : ''}`

  if (normalized.includes('gmail') || normalized === 'app-mail 邮件' || normalized.includes('邮件')) {
    return (
      <span
        className={`${cardClass} plugin-brand-icon--card`}
        style={{ width: size, height: size, borderRadius: radius }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 32 32" width={Math.round(size * 0.66)} height={Math.round(size * 0.66)}>
          <path fill="#4285F4" d="M3 9.5V24a2 2 0 0 0 2 2h4V14.2L3 9.5z" />
          <path fill="#34A853" d="M23 14.2V26h4a2 2 0 0 0 2-2V9.5l-6 4.7z" />
          <path fill="#FBBC05" d="M23 7.5v6.7l6-4.7V8a2.5 2.5 0 0 0-4-2l-2 1.5z" />
          <path fill="#EA4335" d="M9 14.2V7.5l7 5.3 7-5.3v6.7l-7 5.3-7-5.3z" />
          <path fill="#C5221F" d="M3 8v1.5l6 4.7V7.5L7 6a2.5 2.5 0 0 0-4 2z" />
        </svg>
      </span>
    )
  }

  if (normalized.includes('drive')) {
    return (
      <span
        className={`${cardClass} plugin-brand-icon--card`}
        style={{ width: size, height: size, borderRadius: radius }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 32 32" width={Math.round(size * 0.66)} height={Math.round(size * 0.66)}>
          <path fill="#0066DA" d="M5.6 25.5L11.2 16l4.8 8.3-2.9 1.2H5.6z" />
          <path fill="#00AC47" d="M16 7l-5.6 9.6-4.8-2.8L11.2 4.2 16 7z" />
          <path fill="#EA4335" d="M26.4 18.5l-5.6 7H13.1l2.9-5h10.4z" />
          <path fill="#FFBA00" d="M16 7l5.6 9.6h5.6L21.6 7H16z" />
          <path fill="#00832D" d="M11.2 16l-5.6 9.5L3.2 21l4.8-8.3L11.2 16z" />
          <path fill="#2684FC" d="M20.8 25.5l5.6-7-4.8-2.9-4.6 8 3.8 1.9z" />
        </svg>
      </span>
    )
  }

  if (normalized.includes('calendar') || normalized.includes('日历') || normalized.includes('ical')) {
    return (
      <span
        className={`${cardClass} plugin-brand-icon--card`}
        style={{ width: size, height: size, borderRadius: radius }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 32 32" width={Math.round(size * 0.72)} height={Math.round(size * 0.72)}>
          <rect x="4" y="4" width="24" height="24" rx="5" fill="#fff" stroke="#E0E3E7" strokeWidth="1.5" />
          <path d="M4 9a5 5 0 0 1 5-5h14a5 5 0 0 1 5 5v2H4V9z" fill="#4285F4" />
          <rect x="21" y="21" width="7" height="7" rx="1.5" fill="#34A853" />
          <rect x="4" y="21" width="6" height="7" rx="1.5" fill="#FBBC05" />
          <text x="16" y="21.5" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1A73E8" fontFamily="system-ui, sans-serif">31</text>
        </svg>
      </span>
    )
  }

  if (normalized.includes('github')) {
    return (
      <span
        className={`${cardClass} plugin-brand-icon--card`}
        style={{ width: size, height: size, borderRadius: radius, background: '#18181b', borderColor: '#18181b' }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" width={Math.round(size * 0.62)} height={Math.round(size * 0.62)} fill="#ffffff">
          <path d="M12 2C6.48 2 2 6.58 2 12.23c0 4.52 2.87 8.35 6.84 9.7.5.1.68-.22.68-.49 0-.24-.01-.88-.01-1.73-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.63.07-.63 1 .07 1.53 1.05 1.53 1.05.89 1.57 2.34 1.12 2.91.85.09-.66.35-1.12.63-1.38-2.22-.26-4.56-1.14-4.56-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.27 2.75 1.05A9.38 9.38 0 0 1 12 6.84c.85 0 1.71.12 2.51.35 1.91-1.32 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.93-2.34 4.8-4.57 5.05.36.32.68.94.68 1.9 0 1.37-.01 2.47-.01 2.81 0 .27.18.6.69.49A10.22 10.22 0 0 0 22 12.23C22 6.58 17.52 2 12 2z" />
        </svg>
      </span>
    )
  }

  if (normalized.includes('codeguard')) {
    return (
      <span
        className={cardClass}
        style={{ width: size, height: size, borderRadius: radius, background: '#111114' }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 32 32" width={Math.round(size * 0.72)} height={Math.round(size * 0.72)}>
          <path fill="#ffffff" d="M8 10l3.5 4.2A7.5 7.5 0 0 1 16 13c1.6 0 3.2.5 4.5 1.2L24 10v7.5a7.5 7.5 0 0 1-16 0V10z" />
          <circle cx="13" cy="18.2" r="1.4" fill="#111114" />
          <circle cx="19" cy="18.2" r="1.4" fill="#111114" />
          <path d="M15 20.5h2l-1 1.3-1-1.3z" fill="#111114" />
        </svg>
      </span>
    )
  }

  if (normalized.includes('macos')) {
    return (
      <span
        className={cardClass}
        style={{ width: size, height: size, borderRadius: radius, background: '#262629' }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 32 32" width={Math.round(size * 0.68)} height={Math.round(size * 0.68)} fill="none">
          <rect x="4" y="6" width="24" height="20" rx="4" stroke="#e4e4e7" strokeWidth="2" />
          <path d="M10 13l4 3-4 3" stroke="#ffffff" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M17 19h5" stroke="#a1a1aa" strokeWidth="2.1" strokeLinecap="round" />
        </svg>
      </span>
    )
  }

  if (normalized.includes('cloud')) {
    return (
      <span
        className={`${cardClass} plugin-brand-icon--card`}
        style={{ width: size, height: size, borderRadius: radius }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 32 32" width={Math.round(size * 0.72)} height={Math.round(size * 0.72)} fill="none">
          <path d="M10.5 23.5h11.2a4.8 4.8 0 0 0 .9-9.5 6.4 6.4 0 0 0-12.3-1.4A4.6 4.6 0 0 0 10.5 23.5z" stroke="#18181b" strokeWidth="2" strokeLinejoin="round" />
          <path d="M12.5 16.5l2.5 2-2.5 2M17 20.5h3" stroke="#18181b" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    )
  }

  if (normalized.includes('context7')) {
    return (
      <span
        className={cardClass}
        style={{ width: size, height: size, borderRadius: radius, background: '#0c7c4e' }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 32 32" width={Math.round(size * 0.72)} height={Math.round(size * 0.72)} fill="none">
          <path d="M11 9H8v14h3M21 9h3v14h-3" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M13.5 12h5.5l-3.6 8.5" stroke="#b7f5d8" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    )
  }

  if (normalized.includes('creative')) {
    return (
      <span
        className={cardClass}
        style={{ width: size, height: size, borderRadius: radius, background: 'linear-gradient(135deg, #b68df7, #6d55ea)' }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 32 32" width={Math.round(size * 0.68)} height={Math.round(size * 0.68)} fill="none">
          <path d="M16 6a10 10 0 1 0 0 20c1.4 0 2.2-1 2.2-2.1 0-.6-.2-1.1-.5-1.5-.3-.4-.4-.8-.4-1.3 0-1.1.9-2 2-2h2.2A4.5 4.5 0 0 0 26 14.6C26 9.8 21.5 6 16 6z" fill="#ffffff" fillOpacity="0.92" />
          <circle cx="11.5" cy="14" r="1.4" fill="#6d55ea" />
          <circle cx="15.5" cy="11.2" r="1.4" fill="#6d55ea" />
          <circle cx="20" cy="13.8" r="1.4" fill="#6d55ea" />
        </svg>
      </span>
    )
  }

  if (normalized.includes('deepwiki')) {
    return (
      <span
        className={`${cardClass} plugin-brand-icon--card`}
        style={{ width: size, height: size, borderRadius: radius }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 32 32" width={Math.round(size * 0.72)} height={Math.round(size * 0.72)} fill="none">
          <circle cx="14.5" cy="14.5" r="7.5" fill="#e0f4ff" stroke="#18a0fb" strokeWidth="2.3" />
          <path d="M20 20l5.5 5.5" stroke="#18a0fb" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      </span>
    )
  }

  if (normalized.includes('finances') || normalized.includes('stripe')) {
    const isStripe = normalized.includes('stripe')
    return (
      <span
        className={cardClass}
        style={{ width: size, height: size, borderRadius: radius, background: isStripe ? '#635bff' : '#23b457' }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 32 32" width={Math.round(size * 0.65)} height={Math.round(size * 0.65)} fill="none">
          <circle cx="16" cy="16" r="10.5" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="1.5" />
          <text x="16" y="21" textAnchor="middle" fontSize="15" fontWeight="700" fill="#ffffff" fontFamily="system-ui, sans-serif">
            {isStripe ? 'S' : '$'}
          </text>
        </svg>
      </span>
    )
  }

  if (normalized.includes('health')) {
    return (
      <span
        className={`${cardClass} plugin-brand-icon--card`}
        style={{ width: size, height: size, borderRadius: radius }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 32 32" width={Math.round(size * 0.65)} height={Math.round(size * 0.65)}>
          <path
            fill="#ff2d55"
            d="M16 26.2s-8.8-5.4-10.7-11.1C4 11.1 6.7 7 10.8 7c2.3 0 4.1 1.2 5.2 2.9C17.1 8.2 18.9 7 21.2 7 25.3 7 28 11.1 26.7 15.1 24.8 20.8 16 26.2 16 26.2z"
          />
        </svg>
      </span>
    )
  }

  if (normalized.includes('slack')) {
    return (
      <span
        className={`${cardClass} plugin-brand-icon--card`}
        style={{ width: size, height: size, borderRadius: radius }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 32 32" width={Math.round(size * 0.66)} height={Math.round(size * 0.66)}>
          <rect x="6" y="13.5" width="8" height="3.2" rx="1.6" fill="#E01E5A" />
          <rect x="13.5" y="6" width="3.2" height="8" rx="1.6" fill="#36C5F0" />
          <rect x="18" y="15.3" width="8" height="3.2" rx="1.6" fill="#2EB67D" />
          <rect x="15.3" y="18" width="3.2" height="8" rx="1.6" fill="#ECB22E" />
        </svg>
      </span>
    )
  }

  if (normalized.includes('figma')) {
    return (
      <span
        className={cardClass}
        style={{ width: size, height: size, borderRadius: radius, background: '#1e1e1e' }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" width={Math.round(size * 0.62)} height={Math.round(size * 0.62)}>
          <path fill="#F24E1E" d="M8.5 3h3.5v6H8.5a3 3 0 0 1 0-6z" />
          <path fill="#FF7262" d="M12 3h3.5a3 3 0 0 1 0 6H12V3z" />
          <path fill="#A259FF" d="M8.5 9H12v6H8.5a3 3 0 0 1 0-6z" />
          <path fill="#1ABCFE" d="M12 12a3 3 0 1 1 6 0 3 3 0 0 1-6 0z" />
          <path fill="#0ACF83" d="M8.5 15H12v3a3 3 0 1 1-3.5-3z" />
        </svg>
      </span>
    )
  }

  if (normalized.includes('linear')) {
    return (
      <span
        className={cardClass}
        style={{ width: size, height: size, borderRadius: radius, background: '#5e6ad2' }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" width={Math.round(size * 0.6)} height={Math.round(size * 0.6)} fill="none">
          <circle cx="12" cy="12" r="8.5" stroke="#ffffff" strokeWidth="1.8" />
          <path d="M5.5 15.5l10-10M7.5 18l10.5-10.5" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </span>
    )
  }

  if (normalized.includes('notion')) {
    return (
      <span
        className={`${cardClass} plugin-brand-icon--card`}
        style={{ width: size, height: size, borderRadius: radius }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" width={Math.round(size * 0.64)} height={Math.round(size * 0.64)}>
          <path fill="#191919" d="M5 5.5L15.8 4l3.2 2.2v12.6L8 20.5 5 18V5.5zm3.4 2.8v8.4h1.9v-5.3l4.2 5.3h1.9V8.3h-1.9v5.2l-4.2-5.2H8.4z" />
        </svg>
      </span>
    )
  }

  if (normalized.includes('dropbox')) {
    return (
      <span
        className={`${cardClass} plugin-brand-icon--card`}
        style={{ width: size, height: size, borderRadius: radius }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" width={Math.round(size * 0.64)} height={Math.round(size * 0.64)} fill="#0061FF">
          <path d="M7.5 4L2.5 7.2 7.5 10.4 12 7.2 7.5 4zM16.5 4L12 7.2 16.5 10.4 21.5 7.2 16.5 4zM2.5 13.6L7.5 16.8 12 13.6 7.5 10.4 2.5 13.6zM16.5 10.4L12 13.6 16.5 16.8 21.5 13.6 16.5 10.4zM12 14.8l-4.5 2.9 4.5 2.8 4.5-2.8-4.5-2.9z" />
        </svg>
      </span>
    )
  }

  return (
    <span
      className={cardClass}
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        background: `linear-gradient(145deg, ${color}, color-mix(in srgb, ${color} 72%, #111))`,
        color: '#ffffff',
        fontSize: size >= 48 ? 20 : 12.5,
      }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 32 32" width={size} height={size} style={{ position: 'absolute', inset: 0, opacity: 0.16 }}>
        <defs>
          <linearGradient id={uid} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect width="32" height="32" rx={radius} fill={`url(#${uid})`} />
      </svg>
      <span style={{ position: 'relative', zIndex: 1, fontWeight: 650 }}>{letter}</span>
    </span>
  )
}

interface AppDetailViewProps {
  app: PluginItem
  onBack: () => void
  onUninstall?: (app: PluginItem) => void
  onAction?: (message: string) => void
  onBrowseDetails?: (app: PluginItem) => void
}

/**
 * Renders the inline Settings > Plugins > App detail subpage matching native Codex layout.
 */
export function AppDetailView({
  app,
  onBack,
  onUninstall,
  onAction,
  onBrowseDetails,
}: AppDetailViewProps) {
  const metadata = getMetadataForApp(app)
  const [accounts, setAccounts] = useState<ConnectedAccount[]>([
    {
      id: 'primary',
      email: 'marchen@example.com',
      role: 'Primary',
      color: '#8e44ad',
      initial: 'M',
    },
  ])
  const [menuAccountId, setMenuAccountId] = useState<string | null>(null)

  const extraCandidates: Omit<ConnectedAccount, 'id'>[] = [
    { email: 'work@example.com', role: 'Secondary', color: '#2b6cb0', initial: 'W' },
    { email: 'team@codex.dev', role: 'Workspace', color: '#0e7490', initial: 'T' },
  ]

  function handleAddAccount() {
    const next = extraCandidates.find((candidate) => !accounts.some((item) => item.email === candidate.email))
    if (!next) {
      const switched = accounts[0]
      onAction?.(`已切换到账户：${switched.email}`)
      return
    }
    const created: ConnectedAccount = { ...next, id: `acc-${accounts.length + 1}` }
    setAccounts((current) => [...current, created])
    onAction?.(`已连接账户：${created.email}`)
  }

  function handleSetPrimary(id: string) {
    setAccounts((current) =>
      current.map((item) => ({
        ...item,
        role: item.id === id ? 'Primary' : 'Secondary',
      })),
    )
    const target = accounts.find((item) => item.id === id)
    setMenuAccountId(null)
    if (target) onAction?.(`已将 ${target.email} 设为主要账户`)
  }

  function handleDisconnect(id: string) {
    const target = accounts.find((item) => item.id === id)
    setAccounts((current) => current.filter((item) => item.id !== id))
    setMenuAccountId(null)
    if (target) onAction?.(`已断开账户：${target.email}`)
  }

  const aboutRows: { label: string; value: string; interactive?: boolean }[] = [
    { label: '关联日期', value: metadata.connectedDate },
    { label: '类别', value: metadata.category },
    { label: '开发者', value: metadata.developer },
    { label: '插件版本', value: metadata.version },
    { label: '网站', value: metadata.website },
    { label: '隐私政策', value: metadata.privacyPolicy, interactive: true },
    { label: '服务条款', value: metadata.termsOfService, interactive: true },
    { label: '支持的授权方式', value: metadata.supportedAuth },
    { label: '使用的授权方式', value: metadata.usedAuth },
  ]

  return (
    <div className="app-detail-shell">
      <nav className="app-detail-breadcrumb" aria-label="面包屑导航">
        <button type="button" className="app-detail-breadcrumb__link" onClick={onBack}>
          插件设置
        </button>
        <ChevronRight size={14} strokeWidth={1.7} className="app-detail-breadcrumb__sep" aria-hidden="true" />
        <span className="app-detail-breadcrumb__current">{app.name}</span>
      </nav>

      <div className="app-detail-body">
        <header className="app-detail-header">
          <div className="app-detail-header__identity">
            <PluginBrandIcon id={app.id} name={app.name} color={app.color} letter={app.letter} size={56} />
            <div className="app-detail-header__copy">
              <h1>{app.name}</h1>
              <p>{app.description}</p>
            </div>
          </div>
          <div className="app-detail-header__actions">
            <button
              type="button"
              className="app-detail-btn app-detail-btn--soft"
              onClick={() => {
                if (onBrowseDetails) {
                  onBrowseDetails(app)
                } else {
                  onAction?.(`正在查看 ${app.name} 详情`)
                }
              }}
            >
              查看详情
            </button>
            <button
              type="button"
              className="app-detail-btn app-detail-btn--danger-outline"
              onClick={() => {
                onAction?.(`已卸载 ${app.name}（本地演示）`)
                onUninstall?.(app)
                onBack()
              }}
            >
              卸载
            </button>
          </div>
        </header>

        <section className="app-detail-section">
          <h2>已连接的账户</h2>
          <div className="app-detail-accounts">
            {accounts.map((account) => (
              <div className="app-detail-account-row" key={account.id}>
                <span className="app-detail-account-avatar" style={{ background: account.color }} aria-hidden="true">
                  {account.initial}
                </span>
                <div className="app-detail-account-copy">
                  <strong>{account.email}</strong>
                  <span>{account.role}</span>
                </div>
                <div className="app-detail-account-actions">
                  <button
                    type="button"
                    className="app-detail-btn app-detail-btn--soft"
                    onClick={() => onAction?.(`已重新连接账户：${account.email}`)}
                  >
                    重新连接
                  </button>
                  <div className="app-detail-more-wrap">
                    <button
                      type="button"
                      className="app-detail-more-btn"
                      aria-label={`${account.email} 更多操作`}
                      aria-expanded={menuAccountId === account.id}
                      onClick={() => setMenuAccountId((current) => (current === account.id ? null : account.id))}
                    >
                      <MoreHorizontal size={16} strokeWidth={1.8} aria-hidden="true" />
                    </button>
                    {menuAccountId === account.id && (
                      <div className="app-detail-more-menu" role="menu">
                        {account.role !== 'Primary' && (
                          <button type="button" role="menuitem" onClick={() => handleSetPrimary(account.id)}>
                            设为主要账户
                          </button>
                        )}
                        <button type="button" role="menuitem" onClick={() => handleDisconnect(account.id)}>
                          断开连接
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
            <button type="button" className="app-detail-add-account" onClick={handleAddAccount}>
              <span className="app-detail-add-account__icon" aria-hidden="true">
                <Plus size={16} strokeWidth={1.8} />
              </span>
              <span>连接另一个账户</span>
            </button>
          </div>
        </section>

        <section className="app-detail-section">
          <h2>关于</h2>
          <div className="app-detail-about">
            {aboutRows.map((row) => (
              <div className="app-detail-about__row" key={row.label}>
                <span className="app-detail-about__label">{row.label}</span>
                {row.interactive ? (
                  <button
                    type="button"
                    className="app-detail-about__link"
                    onClick={() => onAction?.(`${app.name} · ${row.value}（本地演示）`)}
                  >
                    {row.value}
                  </button>
                ) : (
                  <span className="app-detail-about__value">{row.value}</span>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
