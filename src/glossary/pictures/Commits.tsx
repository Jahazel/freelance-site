import { useState, type CSSProperties } from 'react'
import { Mark } from '../Mark'

const LAST = 20
const PLACES = [
  { place: 'In AGENTS.md', who: 'The model decides', misses: [2, 4, 9, 12, 13, 18] },
  { place: 'In a script', who: 'Code runs it', misses: [] },
]

export function Commits() {
  const [made, setMade] = useState(10)
  return (
    <div className="w-full max-w-md">
      <label className="flex items-center gap-x-label @max-[12rem]:flex-wrap @max-[12rem]:justify-between">
        <span className="text-quiet">commits</span>
        <input
          type="range"
          min={1}
          max={LAST}
          value={made}
          onChange={(event) => setMade(Number(event.target.value))}
          className="range -my-4 min-w-0 flex-1 @max-[12rem]:order-last @max-[12rem]:my-0 @max-[12rem]:basis-full"
          style={{ '--handle-at': `${((made - 1) / (LAST - 1)) * 100}%` } as CSSProperties}
        />
        <span aria-hidden="true" className="w-[2ch] text-right tabular-nums">
          {made}
        </span>
      </label>
      <div className="mt-part grid grid-cols-2 gap-x-group gap-y-part @max-[12rem]:grid-cols-1">
        {PLACES.map(({ place, who, misses }) => (
          <div key={place}>
            <div className="grid grid-cols-5 gap-near">
              {Array.from({ length: LAST }, (_, index) => (
                <Mark key={index} state={index >= made ? 'waiting' : misses.includes(index) ? 'missed' : 'kept'} />
              ))}
            </div>
            <p className="mt-label">{place}</p>
            <p className="text-quiet">{who}</p>
            <p role="status" className="text-quiet tabular-nums">
              {`${made - misses.filter((index) => index < made).length} of ${made}`}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}
