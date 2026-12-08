export function ChatBubbleIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="thread-row__icon">
      <path
        d="M8 2.25C4.824 2.25 2.25 4.712 2.25 7.75C2.25 8.88 2.61 9.93 3.22 10.8L2.45 13.35L5.18 12.64C6.02 13.03 6.98 13.25 8 13.25C11.176 13.25 13.75 10.788 13.75 7.75C13.75 4.712 11.176 2.25 8 2.25Z"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function TiltedPinIcon({ pinned }: { pinned: boolean }) {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <g transform="rotate(45 8 8)">
        <path
          d="M5.4 2.7H10.6C10.95 2.7 11.2 2.95 11.2 3.3C11.2 3.65 10.95 3.9 10.6 3.9H9.9L10.3 7.5L11.7 9.15C11.88 9.37 11.72 9.7 11.43 9.7H4.57C4.28 9.7 4.12 9.37 4.3 9.15L5.7 7.5L6.1 3.9H5.4C5.05 3.9 4.8 3.65 4.8 3.3C4.8 2.95 5.05 2.7 5.4 2.7Z"
          fill={pinned ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth={pinned ? '1.15' : '1.4'}
          strokeLinejoin="round"
        />
        <path
          d="M8 9.7V13.6"
          stroke="currentColor"
          strokeWidth="1.45"
          strokeLinecap="round"
        />
      </g>
    </svg>
  )
}
