import { Mark } from './Mark'

export function Marks({ rows }: { rows: boolean[][] }) {
  return (
    <span className="grid w-[85%] gap-y-[12%]">
      {rows.map((row, index) => (
        <span key={index} className="grid auto-cols-fr grid-flow-col gap-x-[6%]">
          {row.map((kept, at) => (
            <Mark key={at} state={kept ? 'kept' : 'missed'} />
          ))}
        </span>
      ))}
    </span>
  )
}
