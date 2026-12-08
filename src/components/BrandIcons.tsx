import { useId } from 'react'

export interface BrandIconProps {
  name: string
  size?: number
  className?: string
}

const PLUGIN_ACCENTS: Record<string, string> = {
  gmail: '#ea4335',
  'google drive': '#1a73e8',
  'google calendar': '#1a73e8',
  github: '#24292f',
  'icloud calendar': '#e11d48',
  'outlook email': '#0f6cbd',
  doordash: '#ff3008',
  instacart: '#2e8b22',
  shop: '#5a31f4',
  'best buy': '#0046be',
  capcut: '#111111',
  'eight sleep': '#111111',
  dropbox: '#0061ff',
  'intuit quickbooks': '#2ca01c',
  hubspot: '#ff7a59',
  stripe: '#635bff',
  codeguard: '#18181b',
  'build macos apps': '#27272a',
  'cloud environment': '#374151',
  context7: '#059669',
  'creative production': '#7c3aed',
  deepwiki: '#0ea5e9',
  finances: '#16a34a',
  health: '#ef4444',
  motionstudio: '#059669',
  notegraph: '#7c3aed',
  'openai developers': '#18181b',
  pageprobe: '#27272a',
  'product design': '#9333ea',
  'record & replay': '#dc2626',
  deploybox: '#18181b',
  browserbridge: '#10b981',
}

export function getPluginAccentColor(name: string): string {
  return PLUGIN_ACCENTS[name.trim().toLowerCase()] ?? '#4f46e5'
}

export function PluginBrandIcon({ name, size = 32, className }: BrandIconProps) {
  const key = name.trim().toLowerCase()
  const uid = useId().replace(/:/g, '')
  const wrapClass = className ? `brand-icon ${className}` : 'brand-icon'

  switch (key) {
    case 'gmail':
      return (
        <svg className={wrapClass} width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <rect width="32" height="32" rx="8" fill="#FFFFFF" stroke="rgba(0,0,0,0.06)" />
          <path d="M7 22.5V12.2L16 18.8L25 12.2V22.5C25 23.33 24.33 24 23.5 24H21.2V16.6L16 20.4L10.8 16.6V24H8.5C7.67 24 7 23.33 7 22.5Z" fill="#4285F4" />
          <path d="M7 10.6C7 9.48 8.26 8.83 9.16 9.5L16 14.55L22.84 9.5C23.74 8.83 25 9.48 25 10.6V12.2L16 18.8L7 12.2V10.6Z" fill="#EA4335" />
          <path d="M21.2 16.6V24H23.5C24.33 24 25 23.33 25 22.5V12.2L21.2 15V16.6Z" fill="#34A853" />
          <path d="M21.2 10.7L25 12.2V10.6C25 9.48 23.74 8.83 22.84 9.5L21.2 10.7Z" fill="#FBBC05" />
          <path d="M7 12.2L10.8 15V24H8.5C7.67 24 7 23.33 7 22.5V12.2Z" fill="#4285F4" />
          <path d="M7 10.6V12.2L10.8 15V10.7L9.16 9.5C8.26 8.83 7 9.48 7 10.6Z" fill="#C5221F" />
        </svg>
      )

    case 'google drive':
      return (
        <svg className={wrapClass} width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <rect width="32" height="32" rx="8" fill="#FFFFFF" stroke="rgba(0,0,0,0.06)" />
          <path d="M12.9 8.2H19.1L25.4 19.1H19.2L12.9 8.2Z" fill="#FBBC05" />
          <path d="M6.6 19.1L12.9 8.2L16 13.6L9.7 24.5L6.6 19.1Z" fill="#0F9D58" />
          <path d="M9.7 24.5L12.8 19.1H25.4L22.3 24.5H9.7Z" fill="#4285F4" />
        </svg>
      )

    case 'google calendar':
      return (
        <svg className={wrapClass} width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <rect x="4" y="4" width="24" height="24" rx="5.5" fill="#FFFFFF" stroke="rgba(0,0,0,0.08)" />
          <path d="M4 9.5C4 6.46 6.46 4 9.5 4H22.5C25.54 4 28 6.46 28 9.5V11H4V9.5Z" fill="#4285F4" />
          <path d="M22.5 4H25C26.66 4 28 5.34 28 7V11H22.5V4Z" fill="#1967D2" />
          <path d="M22.5 28H25C26.66 28 28 26.66 28 25V22.5H22.5V28Z" fill="#34A853" />
          <path d="M4 22.5H9.5V28H7C5.34 28 4 26.66 4 25V22.5Z" fill="#FBBC05" />
          <rect x="9.5" y="11" width="13" height="11.5" fill="#FFFFFF" />
          <text x="16" y="21" textAnchor="middle" fill="#1A73E8" fontSize="10.5" fontWeight="700" fontFamily="system-ui, sans-serif">31</text>
        </svg>
      )

    case 'github':
      return (
        <svg className={wrapClass} width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <circle cx="16" cy="16" r="12.5" fill="#24292F" />
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M16 7.5C11.3 7.5 7.5 11.3 7.5 16C7.5 19.76 9.94 22.94 13.31 24.06C13.73 24.14 13.89 23.88 13.89 23.66C13.89 23.46 13.88 22.8 13.88 22.1C11.75 22.49 11.19 21.58 11.02 21.1C10.92 20.85 10.51 20.09 10.15 19.89C9.85 19.73 9.43 19.34 10.14 19.33C10.81 19.32 11.29 19.95 11.45 20.2C12.22 21.49 13.44 21.13 13.93 20.9C14.01 20.34 14.23 19.96 14.48 19.74C12.59 19.53 10.61 18.8 10.61 15.55C10.61 14.63 10.94 13.87 11.48 13.28C11.39 13.07 11.1 12.19 11.56 11.02C11.56 11.02 12.27 10.8 13.9 11.89C14.58 11.7 15.3 11.61 16.02 11.61C16.74 11.61 17.46 11.7 18.14 11.89C19.77 10.79 20.48 11.02 20.48 11.02C20.94 12.19 20.65 13.07 20.56 13.28C21.1 13.87 21.43 14.62 21.43 15.55C21.43 18.81 19.44 19.53 17.55 19.74C17.86 20.01 18.13 20.53 18.13 21.34C18.13 22.5 18.12 23.43 18.12 23.66C18.12 23.88 18.28 24.15 18.71 24.06C22.07 22.94 24.5 19.75 24.5 16C24.5 11.3 20.7 7.5 16 7.5Z"
            fill="#FFFFFF"
          />
        </svg>
      )

    case 'icloud calendar':
      return (
        <svg className={wrapClass} width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <rect x="3.5" y="3.5" width="25" height="25" rx="6.5" fill="#FFFFFF" stroke="rgba(0,0,0,0.1)" />
          <text x="16" y="11.5" textAnchor="middle" fill="#E11D48" fontSize="6.5" fontWeight="700" fontFamily="system-ui, sans-serif">Tue</text>
          <text x="16" y="23.5" textAnchor="middle" fill="#18181B" fontSize="13.5" fontWeight="700" fontFamily="system-ui, sans-serif">1</text>
        </svg>
      )

    case 'outlook email':
      return (
        <svg className={wrapClass} width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <rect x="3" y="3" width="26" height="26" rx="7" fill="#FFFFFF" stroke="rgba(0,0,0,0.06)" />
          <rect x="11" y="7" width="15" height="17" rx="2.5" fill="#28A8EA" />
          <path d="M11 12.5L18.5 17.5L26 12.5V21.5C26 22.88 24.88 24 23.5 24H13.5C12.12 24 11 22.88 11 21.5V12.5Z" fill="#0078D4" />
          <rect x="5" y="10.5" width="12.5" height="12.5" rx="2.5" fill="#0F6CBD" />
          <circle cx="11.25" cy="16.75" r="3.4" stroke="#FFFFFF" strokeWidth="1.9" />
        </svg>
      )

    case 'doordash':
      return (
        <svg className={wrapClass} width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <rect x="3" y="3" width="26" height="26" rx="7" fill="#FF3008" />
          <path d="M8.5 13.2H18.4C20.9 13.2 22.8 14.5 22.8 16.5C22.8 18.6 20.9 20 18.2 20H13.6L15 17.3H18C19.1 17.3 19.7 16.9 19.7 16.3C19.7 15.8 19.1 15.5 18 15.5H10.2L8.5 13.2Z" fill="#FFFFFF" />
        </svg>
      )

    case 'instacart':
      return (
        <svg className={wrapClass} width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <rect x="3" y="3" width="26" height="26" rx="7" fill="#FFFFFF" stroke="rgba(0,0,0,0.08)" />
          <path d="M16 14.5C19.5 14.5 21 17.2 16 25.5C11 17.2 12.5 14.5 16 14.5Z" fill="#FF7009" />
          <path d="M16 14.2C14.3 10.6 11.4 9.5 9.8 10.5C11.2 12.5 13.4 13.9 16 14.2Z" fill="#0AAD0A" />
          <path d="M16 14.2C17.7 10.6 20.6 9.5 22.2 10.5C20.8 12.5 18.6 13.9 16 14.2Z" fill="#0AAD0A" />
        </svg>
      )

    case 'shop':
      return (
        <svg className={wrapClass} width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <circle cx="16" cy="16" r="13" fill="#5A31F4" />
          <path d="M20.3 12.4C19.6 11.7 18.4 11.3 17 11.3C14.7 11.3 13.1 12.5 13.1 14.1C13.1 15.8 14.6 16.6 16.6 17C18.3 17.4 19 17.9 19 18.7C19 19.7 17.9 20.3 16.4 20.3C14.9 20.3 13.6 19.7 12.7 18.9L11.2 21C12.5 22.1 14.4 22.8 16.5 22.8C19.6 22.8 21.8 21.2 21.8 18.6C21.8 16.5 20.2 15.4 17.7 14.8C16.2 14.5 15.7 14.1 15.7 13.6C15.7 13 16.4 12.6 17.4 12.6C18.4 12.6 19.3 13 20 13.5L20.3 12.4Z" fill="#FFFFFF" />
        </svg>
      )

    case 'best buy':
      return (
        <svg className={wrapClass} width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <rect x="3" y="3" width="26" height="26" rx="7" fill="#0046BE" />
          <path d="M7.5 11.5H20.8L24.5 16L20.8 20.5H7.5V11.5Z" fill="#FFE000" />
          <circle cx="21.5" cy="16" r="1.2" fill="#0046BE" />
          <text x="13.8" y="17.8" textAnchor="middle" fill="#001E73" fontSize="6.5" fontWeight="800" fontFamily="system-ui, sans-serif">BBY</text>
        </svg>
      )

    case 'capcut':
      return (
        <svg className={wrapClass} width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <rect x="3" y="3" width="26" height="26" rx="7" fill="#111111" />
          <path d="M9 11L23 21M23 11L9 21" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
          <rect x="9" y="10" width="14" height="3.2" rx="1.6" fill="#FFFFFF" />
          <rect x="9" y="18.8" width="14" height="3.2" rx="1.6" fill="#FFFFFF" />
        </svg>
      )

    case 'eight sleep':
      return (
        <svg className={wrapClass} width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <rect x="3" y="3" width="26" height="26" rx="7" fill="#111111" />
          <circle cx="16" cy="12.5" r="3.4" stroke="#FFFFFF" strokeWidth="2.3" />
          <circle cx="16" cy="19.5" r="3.8" stroke="#FFFFFF" strokeWidth="2.3" />
        </svg>
      )

    case 'dropbox':
      return (
        <svg className={wrapClass} width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <rect x="3" y="3" width="26" height="26" rx="7" fill="#0061FF" />
          <path d="M12.2 9L7.5 12L12.2 15L16.9 12L12.2 9ZM19.8 9L15.1 12L19.8 15L24.5 12L19.8 9ZM7.5 18L12.2 21L16.9 18L12.2 15L7.5 18ZM19.8 15L15.1 18L19.8 21L24.5 18L19.8 15ZM12.2 22.3L16 24.7L19.8 22.3L16 19.9L12.2 22.3Z" fill="#FFFFFF" />
        </svg>
      )

    case 'intuit quickbooks':
      return (
        <svg className={wrapClass} width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <circle cx="16" cy="16" r="13" fill="#2CA01C" />
          <text x="16" y="20" textAnchor="middle" fill="#FFFFFF" fontSize="12.5" fontWeight="700" fontFamily="system-ui, sans-serif">qb</text>
        </svg>
      )

    case 'hubspot':
      return (
        <svg className={wrapClass} width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <rect x="3" y="3" width="26" height="26" rx="7" fill="#FF7A59" />
          <circle cx="17.5" cy="17.5" r="3.6" stroke="#FFFFFF" strokeWidth="2.2" />
          <circle cx="17.5" cy="9.8" r="1.7" fill="#FFFFFF" />
          <circle cx="10.8" cy="14" r="1.8" fill="#FFFFFF" />
          <circle cx="22.8" cy="21.5" r="1.7" fill="#FFFFFF" />
          <path d="M17.5 11.5V13.9M12.3 14.9L14.5 16.1M20.3 19.6L21.7 20.6" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )

    case 'stripe':
      return (
        <svg className={wrapClass} width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <rect x="3" y="3" width="26" height="26" rx="7" fill="#635BFF" />
          <path d="M15.3 13.1C15.3 12.2 16 11.9 17.2 11.9C18.8 11.9 20.8 12.4 22.3 13.2V9.3C20.6 8.6 18.9 8.3 17.2 8.3C13.1 8.3 10.4 10.4 10.4 13.6C10.4 18.5 17.6 17.7 17.6 19.9C17.6 20.9 16.7 21.3 15.5 21.3C13.7 21.3 11.5 20.6 9.8 19.6V23.5C11.7 24.3 13.7 24.7 15.5 24.7C19.7 24.7 22.6 22.7 22.6 19.4C22.6 14.1 15.3 15.1 15.3 13.1Z" fill="#FFFFFF" />
        </svg>
      )

    case 'codeguard':
      return (
        <svg className={wrapClass} width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <rect x="3" y="3" width="26" height="26" rx="7" fill="#18181B" />
          <path d="M9.5 10.5L13 13.2C14.9 12.7 17.1 12.7 19 13.2L22.5 10.5L22.2 16.3C22.6 19.8 19.8 22.8 16 22.8C12.2 22.8 9.4 19.8 9.8 16.3L9.5 10.5Z" fill="#FFFFFF" />
          <circle cx="13.6" cy="17.2" r="1.25" fill="#18181B" />
          <circle cx="18.4" cy="17.2" r="1.25" fill="#18181B" />
          <path d="M14.8 19.8L16 20.7L17.2 19.8" stroke="#18181B" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )

    case 'build macos apps':
      return (
        <svg className={wrapClass} width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <rect x="3" y="3" width="26" height="26" rx="7" fill="#27272A" />
          <rect x="7" y="8.5" width="18" height="15" rx="3" stroke="#E4E4E7" strokeWidth="1.8" />
          <circle cx="10.2" cy="11.4" r="0.9" fill="#EF4444" />
          <circle cx="12.9" cy="11.4" r="0.9" fill="#F59E0B" />
          <circle cx="15.6" cy="11.4" r="0.9" fill="#10B981" />
          <path d="M13.5 15.2L19 18L13.5 20.8V15.2Z" fill="#FFFFFF" />
        </svg>
      )

    case 'cloud environment':
      return (
        <svg className={wrapClass} width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <rect x="3" y="3" width="26" height="26" rx="7" fill="#F4F4F5" stroke="rgba(0,0,0,0.08)" />
          <path d="M11.5 21.5H20.8C22.84 21.5 24.5 19.84 24.5 17.8C24.5 15.93 23.11 14.39 21.3 14.14C20.75 11.49 18.4 9.5 15.6 9.5C12.4 9.5 9.8 12.1 9.8 15.3C9.8 15.49 9.81 15.68 9.83 15.87C8.24 16.43 7.1 17.95 7.1 19.73C7.1 20.71 7.9 21.5 8.88 21.5H11.5Z" stroke="#27272A" strokeWidth="1.8" strokeLinejoin="round" />
          <circle cx="15.5" cy="16.2" r="2" fill="#0EA5E9" />
        </svg>
      )

    case 'context7':
      return (
        <svg className={wrapClass} width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <rect x="3" y="3" width="26" height="26" rx="7" fill="#059669" />
          <path d="M11.5 9.5H9.5V22.5H11.5M20.5 9.5H22.5V22.5H20.5" stroke="#A7F3D0" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M13 12.2H19L15.2 20.5" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )

    case 'creative production':
      return (
        <svg className={wrapClass} width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <defs>
            <radialGradient id={`${uid}-cp`} cx="35%" cy="30%" r="75%">
              <stop offset="0%" stopColor="#E9D5FF" />
              <stop offset="48%" stopColor="#A855F7" />
              <stop offset="100%" stopColor="#6D28D9" />
            </radialGradient>
          </defs>
          <circle cx="16" cy="16" r="13" fill={`url(#${uid}-cp)`} />
          <path d="M16 9.5L17.6 14.4L22.5 16L17.6 17.6L16 22.5L14.4 17.6L9.5 16L14.4 14.4L16 9.5Z" fill="#FFFFFF" />
          <circle cx="21" cy="11" r="1.2" fill="#FDE68A" />
        </svg>
      )

    case 'deepwiki':
      return (
        <svg className={wrapClass} width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <rect x="3" y="3" width="26" height="26" rx="7" fill="#E0F2FE" />
          <circle cx="14.5" cy="14.5" r="5.5" stroke="#0284C7" strokeWidth="2.4" />
          <path d="M18.8 18.8L23 23" stroke="#0284C7" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="14.5" cy="14.5" r="2" fill="#38BDF8" />
        </svg>
      )

    case 'finances':
      return (
        <svg className={wrapClass} width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <circle cx="16" cy="16" r="13" fill="#22C55E" />
          <circle cx="16" cy="16" r="9.5" stroke="rgba(255,255,255,0.45)" strokeWidth="1.2" />
          <text x="16" y="20.6" textAnchor="middle" fill="#FFFFFF" fontSize="14.5" fontWeight="700" fontFamily="system-ui, sans-serif">$</text>
        </svg>
      )

    case 'health':
      return (
        <svg className={wrapClass} width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M11.6 4.5H20.4L27.5 11.6V20.4L20.4 27.5H11.6L4.5 20.4V11.6L11.6 4.5Z" fill="#EF4444" />
          <path d="M16 21.8C16 21.8 10.5 18.4 10.5 14.3C10.5 12.5 11.9 11.2 13.5 11.2C14.6 11.2 15.5 11.8 16 12.6C16.5 11.8 17.4 11.2 18.5 11.2C20.1 11.2 21.5 12.5 21.5 14.3C21.5 18.4 16 21.8 16 21.8Z" fill="#FFFFFF" />
        </svg>
      )

    case 'motionstudio':
      return (
        <svg className={wrapClass} width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <rect x="3" y="3" width="26" height="26" rx="7" fill="#FFFFFF" stroke="rgba(0,0,0,0.08)" />
          <path d="M11.8 11.8L7.4 16L11.8 20.2" stroke="#10B981" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M20.2 11.8L24.6 16L20.2 20.2" stroke="#3B82F6" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M17.6 10.2L14.4 21.8" stroke="#8B5CF6" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      )

    case 'notegraph':
      return (
        <svg className={wrapClass} width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-nlm1`} x1="6" y1="6" x2="26" y2="26" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FBBF24" />
              <stop offset="100%" stopColor="#F97316" />
            </linearGradient>
            <linearGradient id={`${uid}-nlm2`} x1="16" y1="14" x2="26" y2="26" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#8B5CF6" />
              <stop offset="100%" stopColor="#4F46E5" />
            </linearGradient>
          </defs>
          <path d="M16 5L25.5 10.5V21.5L16 27L6.5 21.5V10.5L16 5Z" fill="#FDE68A" />
          <path d="M16 5L25.5 10.5L16 16L6.5 10.5L16 5Z" fill={`url(#${uid}-nlm1)`} />
          <path d="M16 16L25.5 10.5V21.5L16 27V16Z" fill={`url(#${uid}-nlm2)`} />
          <path d="M6.5 10.5L16 16V27L6.5 21.5V10.5Z" fill="#EC4899" opacity="0.88" />
        </svg>
      )

    case 'openai developers':
      return (
        <svg className={wrapClass} width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <rect x="3" y="3" width="26" height="26" rx="7" fill="#F4F4F5" stroke="rgba(0,0,0,0.08)" />
          <circle cx="16" cy="16" r="7.2" stroke="#18181B" strokeWidth="1.7" strokeDasharray="3.2 2" />
          <path d="M16 9.5L21.6 12.8V19.2L16 22.5L10.4 19.2V12.8L16 9.5Z" stroke="#18181B" strokeWidth="1.7" strokeLinejoin="round" />
          <circle cx="16" cy="16" r="2.1" fill="#18181B" />
        </svg>
      )

    case 'pageprobe':
      return (
        <svg className={wrapClass} width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <rect x="3" y="3" width="26" height="26" rx="7" fill="#F9FAFB" stroke="rgba(0,0,0,0.08)" />
          <circle cx="15" cy="14" r="5" stroke="#18181B" strokeWidth="1.8" />
          <path d="M19.5 11.5C22.2 11.8 23.5 14.5 22.5 18C21.8 20.5 23 22 24.5 22.5" stroke="#18181B" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M9.5 23.5C10.5 20.5 12.5 19.2 15 19.2C17.5 19.2 19.5 20.5 20.5 23.5" stroke="#18181B" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      )

    case 'product design':
      return (
        <svg className={wrapClass} width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-pd`} x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#C084FC" />
              <stop offset="100%" stopColor="#7E22CE" />
            </linearGradient>
          </defs>
          <rect x="3" y="3" width="26" height="26" rx="7" fill={`url(#${uid}-pd)`} />
          <rect x="8.5" y="8.5" width="6.2" height="6.2" rx="1.6" stroke="#FFFFFF" strokeWidth="1.7" />
          <rect x="17.3" y="8.5" width="6.2" height="6.2" rx="3.1" stroke="#FFFFFF" strokeWidth="1.7" />
          <rect x="8.5" y="17.3" width="15" height="6.2" rx="1.6" stroke="#FFFFFF" strokeWidth="1.7" />
        </svg>
      )

    case 'record & replay':
      return (
        <svg className={wrapClass} width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <rect x="3" y="3" width="26" height="26" rx="7" fill="#18181B" />
          <circle cx="16" cy="16" r="8.2" stroke="#EF4444" strokeWidth="2.2" />
          <circle cx="16" cy="16" r="4.2" fill="#EF4444" />
        </svg>
      )

    case 'deploybox':
      return (
        <svg className={wrapClass} width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <rect x="3" y="3" width="26" height="26" rx="7" fill="#F4F4F5" stroke="rgba(0,0,0,0.08)" />
          <path d="M16 7.5L23.5 23.5L16 19.6L8.5 23.5L16 7.5Z" fill="#18181B" />
        </svg>
      )

    case 'browserbridge':
      return (
        <svg className={wrapClass} width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <rect x="3" y="3" width="26" height="26" rx="7" fill="#10B981" />
          <path d="M8.5 11.5L12 20.8L16 13.5L20 20.8L23.5 11.5" stroke="#FFFFFF" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )

    default: {
      let hash = 0
      for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) >>> 0
      const palettes = [
        ['#6366F1', '#8B5CF6'],
        ['#0EA5E9', '#2563EB'],
        ['#10B981', '#059669'],
        ['#F59E0B', '#EA580C'],
        ['#EC4899', '#9333EA'],
      ]
      const [c1, c2] = palettes[hash % palettes.length]
      return (
        <svg className={wrapClass} width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-def`} x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={c1} />
              <stop offset="100%" stopColor={c2} />
            </linearGradient>
          </defs>
          <rect x="3" y="3" width="26" height="26" rx="7" fill={`url(#${uid}-def)`} />
          <path d="M16 9L22 12.5V19.5L16 23L10 19.5V12.5L16 9Z" stroke="#FFFFFF" strokeWidth="1.9" strokeLinejoin="round" />
          <circle cx="16" cy="16" r="2.2" fill="#FFFFFF" />
        </svg>
      )
    }
  }
}

export interface SkillIconProps extends BrandIconProps {
  id?: string
}

export function SkillGradientIcon({ name, id = '', size = 32, className }: SkillIconProps) {
  const uid = useId().replace(/:/g, '')
  const wrapClass = className ? `brand-icon ${className}` : 'brand-icon'
  const lower = `${name} ${id}`.toLowerCase()

  if (lower.includes('github') || lower.includes('issue') || lower.includes('goal')) {
    return <PluginBrandIcon name="GitHub" size={size} className={className} />
  }

  let hash = 0
  for (let i = 0; i < lower.length; i++) hash = (hash * 31 + lower.charCodeAt(i)) >>> 0

  const themes = [
    { top: '#FCD34D', left: '#FB7185', right: '#6366F1', glow: '#A855F7' },
    { top: '#FBBF24', left: '#F97316', right: '#7C3AED', glow: '#EC4899' },
    { top: '#34D399', left: '#0EA5E9', right: '#6366F1', glow: '#38BDF8' },
    { top: '#FDE047', left: '#EC4899', right: '#4F46E5', glow: '#8B5CF6' },
  ]
  const palette = themes[hash % themes.length]

  return (
    <svg className={wrapClass} width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-top`} x1="18" y1="5" x2="18" y2="19" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={palette.top} />
          <stop offset="100%" stopColor={palette.left} />
        </linearGradient>
        <linearGradient id={`${uid}-right`} x1="18" y1="16" x2="29" y2="27" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={palette.glow} />
          <stop offset="100%" stopColor={palette.right} />
        </linearGradient>
        <linearGradient id={`${uid}-left`} x1="7" y1="13" x2="18" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={palette.left} />
          <stop offset="100%" stopColor={palette.glow} />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="32" height="32" rx="8" fill="#FFFFFF" stroke="rgba(0,0,0,0.06)" />
      <path d="M18 6.5L28 12.2L18 17.9L8 12.2L18 6.5Z" fill={`url(#${uid}-top)`} />
      <path d="M8 12.2L18 17.9V29.5L8 23.8V12.2Z" fill={`url(#${uid}-left)`} />
      <path d="M28 12.2L18 17.9V29.5L28 23.8V12.2Z" fill={`url(#${uid}-right)`} />
    </svg>
  )
}
