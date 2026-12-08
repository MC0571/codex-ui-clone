/**
 * Shared navigation SVG icons used identically by IconRail and MoreMenu.
 */
export function ScallopedHeartIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="1.8 1.8 16.4 16.4" fill="none" aria-hidden="true">
      <path
        d="M15.82 12.41A2.75 2.75 0 0 1 12.41 15.82A2.75 2.75 0 0 1 7.59 15.82A2.75 2.75 0 0 1 4.18 12.41A2.75 2.75 0 0 1 4.18 7.59A2.75 2.75 0 0 1 7.59 4.18A2.75 2.75 0 0 1 12.41 4.18A2.75 2.75 0 0 1 15.82 7.59A2.75 2.75 0 0 1 15.82 12.41Z"
        stroke="currentColor"
        strokeWidth="1.32"
        strokeLinejoin="round"
      />
      <path
        d="M10 13.05C10 13.05 6.8 10.95 6.8 9C6.8 7.98 7.58 7.25 8.5 7.25C9.18 7.25 9.72 7.64 10 8.18C10.28 7.64 10.82 7.25 11.5 7.25C12.42 7.25 13.2 7.98 13.2 9C13.2 10.95 10 13.05 10 13.05Z"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function SitesGridIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="1.8 1.8 16.4 16.4" fill="none" aria-hidden="true">
      <rect x="3.6" y="3.6" width="5.2" height="5.2" rx="1.4" stroke="currentColor" strokeWidth="1.35" />
      <circle cx="13.8" cy="6.2" r="2.6" stroke="currentColor" strokeWidth="1.35" />
      <rect x="3.6" y="11.2" width="5.2" height="5.2" rx="1.4" stroke="currentColor" strokeWidth="1.35" />
      <rect x="11.2" y="11.2" width="5.2" height="5.2" rx="1.4" stroke="currentColor" strokeWidth="1.35" />
    </svg>
  )
}

export function CodeReviewBranchIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="1.8 1.8 16.4 16.4" fill="none" aria-hidden="true">
      <circle cx="6.2" cy="5.4" r="1.6" stroke="currentColor" strokeWidth="1.35" />
      <circle cx="6.2" cy="14.6" r="1.6" stroke="currentColor" strokeWidth="1.35" />
      <circle cx="13.8" cy="14.2" r="1.6" stroke="currentColor" strokeWidth="1.35" />
      <path d="M6.2 7V13" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
      <path
        d="M13.8 12.6V8.4C13.8 6.7 12.6 5.6 10.9 5.6H9.9"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      <path
        d="M11.3 4.2L9.7 5.6L11.3 7"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
