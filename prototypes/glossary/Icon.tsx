import { useId } from 'react'

const ARROW = 'M16.2 11H5.8M9.8 7l-4 4 4 4'
const HOUSE = 'M5.6 10.7 11 6.1l5.4 4.6M7.2 9.4v4.8a1.4 1.4 0 0 0 1.4 1.4h4.8a1.4 1.4 0 0 0 1.4-1.4V9.4'

/** A thin moon, in the size of the other icons. It turns to its other side when the mode changes. */
function Moon({ light }: { light: boolean }) {
  const lit = useId()
  return (
    <g className={`origin-center transition-[rotate] duration-600 ease-glide still:transition-none ${light ? 'rotate-180' : 'rotate-0'}`}>
      <mask id={lit} maskUnits="userSpaceOnUse" x="0" y="0" width="22" height="22">
        <path d="M11 6a5 5 0 0 1 0 10z" fill="#fff" stroke="none" />
        <ellipse cx="11" cy="11" rx="3" ry="5" fill="#000" stroke="none" />
      </mask>
      <g transform="rotate(-28 11 11)">
        <circle cx="11" cy="11" r="5" />
        <rect width="22" height="22" fill="currentColor" stroke="none" mask={`url(#${lit})`} />
      </g>
    </g>
  )
}

/**
 * Every icon button: the same line, and one size that never changes. On hover only a circle draws itself around it.
 * It needs a `group/act` parent.
 */
export function Icon({ kind }: { kind: 'back' | 'up' | 'home' | 'light' | 'dark' }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 22 22"
      className={`relative block size-[calc(22em/14)] shrink-0 ${kind === 'up' ? 'rotate-90' : ''}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.1"
    >
      <circle
        cx="11"
        cy="11"
        r="10.2"
        pathLength="1"
        strokeDasharray="1.02 1.1"
        className="origin-center -scale-y-100 [stroke-dashoffset:1.05] transition-[stroke-dashoffset] duration-600 ease-glide group-hover/act:[stroke-dashoffset:0] group-active/act:[stroke-dashoffset:0] still:transition-none"
      />
      {kind === 'light' || kind === 'dark' ? <Moon light={kind === 'light'} /> : <path d={kind === 'home' ? HOUSE : ARROW} />}
    </svg>
  )
}
