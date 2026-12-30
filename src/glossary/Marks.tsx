function Mark({ kept }: { kept: boolean }) {
  return (
    <svg viewBox="-14 -14 28 28" className="block w-full fill-none" strokeWidth="1.1">
      {kept ? (
        <>
          <circle r="13" className="fill-ink" />
          <path d="M-5 .5l3.5 3.5L5-4" vectorEffect="non-scaling-stroke" className="stroke-paper" />
        </>
      ) : (
        <>
          <circle r="12.5" className="stroke-underline" strokeDasharray="2.5 3" vectorEffect="non-scaling-stroke" />
          <path d="M-4-4l8 8M4-4l-8 8" vectorEffect="non-scaling-stroke" className="stroke-quiet" />
        </>
      )}
    </svg>
  )
}

export function Marks({ rows }: { rows: boolean[][] }) {
  return (
    <span className="grid w-[85%] gap-y-[12%]">
      {rows.map((row, index) => (
        <span key={index} className="grid auto-cols-fr grid-flow-col gap-x-[6%]">
          {row.map((kept, at) => (
            <Mark key={at} kept={kept} />
          ))}
        </span>
      ))}
    </span>
  )
}
