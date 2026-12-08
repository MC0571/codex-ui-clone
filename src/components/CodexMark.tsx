export function CodexMark({ size = 20, variant = 'clover' }: { size?: number; variant?: 'clover' | 'bubble' }) {
  if (variant === 'bubble') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 3.2c5.1 0 9.1 3.7 9.1 8.4 0 4.6-4 8.2-9.1 8.2-1.4 0-2.8-.3-4-.8L4.2 20l1-3.3c-1.4-1.4-2.3-3.2-2.3-5.1 0-4.7 4-8.4 9.1-8.4Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <circle cx="9" cy="11.6" r="1.15" fill="currentColor" />
        <circle cx="12" cy="11.6" r="1.15" fill="currentColor" />
        <circle cx="15" cy="11.6" r="1.15" fill="currentColor" />
      </svg>
    )
  }

  const heroSize = size >= 48
  return (
    <svg width={size} height={size} viewBox={heroSize ? '1.8 1.8 20.4 20.4' : '0 0 24 24'} fill="none" aria-hidden="true">
      <path
        d="M12 2.4c1.35 0 2.45.82 2.86 1.97 1.1-.49 2.4-.28 3.31.63.91.91 1.12 2.21.63 3.31 1.15.41 1.97 1.51 1.97 2.86 0 1.35-.82 2.45-1.97 2.86.49 1.1.28 2.4-.63 3.31-.91.91-2.21 1.12-3.31.63-.41 1.15-1.51 1.97-2.86 1.97-1.35 0-2.45-.82-2.86-1.97-1.1.49-2.4.28-3.31-.63-.91-.91-1.12-2.21-.63-3.31-1.15-.41-1.97-1.51-1.97-2.86 0-1.35.82-2.45 1.97-2.86-.49-1.1-.28-2.4.63-3.31.91-.91 2.21-1.12 3.31-.63C9.55 3.22 10.65 2.4 12 2.4Z"
        stroke="currentColor"
        strokeWidth={heroSize ? 1.05 : 1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={size >= 36 && !heroSize ? '2.2 2.6' : undefined}
      />
      <path
        d="M8.7 9.6 11.2 11.8 8.7 14"
        stroke="currentColor"
        strokeWidth={heroSize ? 1.2 : 1.65}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.6 14.3h2.9"
        stroke="currentColor"
        strokeWidth={heroSize ? 1.2 : 1.65}
        strokeLinecap="round"
      />
    </svg>
  )
}
