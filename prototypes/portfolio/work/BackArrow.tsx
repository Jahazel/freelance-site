/**
 * The mirror of the arrow in `TitleLink`: the same head and the same line. A ring says "this is a
 * button". At the top the ring is grey. In the pill it is hidden, because the pill is the outline,
 * and the arrow takes its full length. When you point at either one, a white ring draws itself
 * around the arrow, which gets shorter to fit inside.
 */
export function BackArrow({ pill }: { pill: boolean }) {
  const morph = 'transition-[translate,scale] duration-600 ease-glide still:transition-none'
  return (
    <svg viewBox="0 0 22 22" className="size-[calc(22em/14)]" fill="none" stroke="currentColor" strokeWidth="1.1">
      <circle
        cx="11"
        cy="11"
        r="10.2"
        className={`stroke-ring transition-opacity ease-[ease] still:transition-none ${pill ? 'opacity-0 duration-300' : 'duration-450'}`}
      />
      <circle
        cx="11"
        cy="11"
        r="10.2"
        pathLength="1"
        strokeDasharray="1.02 1.1"
        className="origin-center -scale-y-100 [stroke-dashoffset:1.05] transition-[stroke-dashoffset] duration-600 ease-glide group-hover/back:[stroke-dashoffset:0] group-active/back:[stroke-dashoffset:0] still:transition-none"
      />
      <path
        d="M18.3 11H3.8"
        className={`origin-center ${morph} ${pill ? 'group-hover/back:scale-x-72 group-active/back:scale-x-72' : 'scale-x-72'}`}
      />
      <path
        d="M7.8 7l-4 4 4 4"
        className={`${morph} ${pill ? 'group-hover/back:translate-x-[2.03px] group-active/back:translate-x-[2.03px]' : 'translate-x-[2.03px]'}`}
      />
    </svg>
  )
}
