import type { CSSProperties } from 'react'
import { Mark } from '../Mark'

const RULE_RUNS = ['11010', '10111', '01101', '11100']
const SCRIPT_RUN = '11111'

export function Runs({ mouseVisits }: { mouseVisits: number }) {
  return (
    <span className="grid w-[85%] gap-y-[12%]">
      {[RULE_RUNS[mouseVisits % RULE_RUNS.length], SCRIPT_RUN].map((marks, row) => (
        <span key={row} className="grid auto-cols-fr grid-flow-col gap-x-[6%]">
          {[...marks].map((mark, at) => (
            <span key={at} className="[&_*]:delay-(--turn)" style={{ '--turn': `${at * 70}ms` } as CSSProperties}>
              <Mark state={mark === '1' ? 'kept' : 'missed'} />
            </span>
          ))}
        </span>
      ))}
    </span>
  )
}
