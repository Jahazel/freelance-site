import { useId } from 'react'
import type { Theme } from './useTheme'

/**
 * A thin moon in dark mode that grows to a full one in light mode.
 * `--phase` runs from -1 (new) through 0 (half) to 1 (full), so the change can turn around at any point.
 */
export function ThemeIcon({ theme }: { theme: Theme }) {
  const lit = useId()
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      className={`size-[calc(16em/14)] overflow-visible transition-[--phase] duration-600 ease-glide still:transition-none ${theme === 'light' ? '[--phase:1]' : '[--phase:-0.65]'}`}
    >
      <mask id={lit} maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16">
        <path d="M8 1.7a6.3 6.3 0 0 1 0 12.6z" fill="#fff" />
        <circle cx="8" cy="8" r="6.3" fill="#000" className="origin-center transform-[scaleX(max(0,-1*var(--phase)))]" />
        <circle cx="8" cy="8" r="6.3" fill="#fff" className="origin-center transform-[scaleX(max(0,var(--phase)))]" />
      </mask>
      <g transform="rotate(-28 8 8)">
        <circle cx="8" cy="8" r="6.4" fill="none" stroke="currentColor" strokeWidth="1.1" />
        <rect width="16" height="16" fill="currentColor" mask={`url(#${lit})`} />
      </g>
    </svg>
  )
}
