import { useId } from 'react'

const ARROW = 'M16.2 11H5.8M9.8 7l-4 4 4 4'

function Moon({ light }: { light: boolean }) {
  const lit = useId()
  return (
    <g
      className={`origin-center transition-[rotate] duration-600 ease-glide still:transition-none ${light ? 'rotate-180' : 'rotate-0'}`}
    >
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

export function Icon({ kind }: { kind: 'back' | 'up' | 'light' | 'dark' }) {
  return (
    <svg
      aria-hidden="true"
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
      {kind === 'light' || kind === 'dark' ? <Moon light={kind === 'light'} /> : <path d={ARROW} />}
    </svg>
  )
}
