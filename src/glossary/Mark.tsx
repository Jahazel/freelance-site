export type MarkState = 'waiting' | 'missed' | 'kept'

export function Mark({ state }: { state: MarkState }) {
  const show = (on: boolean) =>
    `transition-[opacity,scale] duration-300 ease-out still:transition-none ${on ? '' : 'scale-75 opacity-0'}`
  return (
    <svg aria-hidden="true" viewBox="-14 -14 28 28" className="block w-full fill-none" strokeWidth="1.1">
      <circle r="2.5" className={`fill-ring ${show(state === 'waiting')}`} />
      <g className={show(state === 'missed')}>
        <circle r="12.5" className="stroke-underline" strokeDasharray="2.5 3" vectorEffect="non-scaling-stroke" />
        <path d="M-4-4l8 8M4-4l-8 8" vectorEffect="non-scaling-stroke" className="stroke-quiet" />
      </g>
      <g className={show(state === 'kept')}>
        <circle r="13" className="fill-ink" />
        <path d="M-5 .5l3.5 3.5L5-4" vectorEffect="non-scaling-stroke" className="stroke-paper" />
      </g>
    </svg>
  )
}
