import type { ComponentType, CSSProperties, ReactNode } from 'react'
import { TERMS, type Term } from '../../src/glossary/terms'

/** Example words, only to see a fuller wall. Entropy and Software rot use the owner's meanings from the wiki. */
const word = (slug: string, name: string, meaning: string): Term => ({ slug, name, meaning, topics: [], prompts: [] })
const SAMPLES = [
  word('context-window', 'Context window', 'The amount of text a model can see at one time.'),
  word('entropy', 'Entropy', 'The amount of disorder in a system.'),
  word('idempotent', 'Idempotent', 'When doing something again changes nothing more.'),
  word('single-source-of-truth', 'Single source of truth', 'One place that holds a fact. Everything else reads it from there.'),
  word('software-rot', 'Software rot', 'When disorder increases in software.'),
]
export const WITH_EXAMPLES = [...TERMS, ...SAMPLES].sort((a, b) => a.name.localeCompare(b.name))

const MOVES = 'duration-600 ease-glide still:transition-none'
/** Parts take turns when the visitor points at the word, and all turn back at once. */
const later = (ms: number) => ({ '--wait': `${ms}ms` }) as CSSProperties

function Drawing({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 200 76" className="block w-[85%] overflow-visible fill-none" strokeWidth="1.1">
      {children}
    </svg>
  )
}

const TEXT = Array.from({ length: 10 }, (_, index) => 10 + index * 20)
function ContextWindow() {
  const leaves = 'group-hover/tile:opacity-0'
  const enters = 'opacity-0 group-hover/tile:opacity-100'
  return (
    <Drawing>
      {TEXT.map((x, at) => (
        <g key={x}>
          <circle cx={x} cy="38" r="5.5" className="fill-ring" />
          <circle
            cx={x}
            cy="38"
            r="5.6"
            className={`fill-ink transition-opacity ${MOVES} ${at < 4 ? leaves : at < 6 ? '' : enters}`}
          />
        </g>
      ))}
      <rect
        x="0"
        y="22"
        width="120"
        height="32"
        rx="8"
        vectorEffect="non-scaling-stroke"
        className={`stroke-quiet transition-[translate] ${MOVES} group-hover/tile:translate-x-[80px]`}
      />
    </Drawing>
  )
}

const GRID = Array.from({ length: 15 }, (_, index) => ({ x: 40 + (index % 5) * 30, y: 12 + Math.floor(index / 5) * 26 }))
const SCATTER = [
  [-26, 9], [-12, -7], [8, 12], [16, -5], [28, 11],
  [-14, 6], [11, 9], [-9, -13], [21, 4], [12, -11],
  [-31, -8], [5, -9], [-15, 7], [7, -12], [32, 3],
]
function Entropy() {
  return (
    <Drawing>
      {GRID.map(({ x, y }, at) => (
        <circle
          key={at}
          cx={x}
          cy={y}
          r="6"
          style={{ '--x': `${SCATTER[at][0]}px`, '--y': `${SCATTER[at][1]}px` } as CSSProperties}
          className={`fill-ink transition-[translate] ${MOVES} group-hover/tile:translate-x-(--x) group-hover/tile:translate-y-(--y)`}
        />
      ))}
    </Drawing>
  )
}

function Idempotent() {
  return (
    <Drawing>
      {[70, 100, 130].map((x, at) => (
        <g key={x}>
          <circle cx={x} cy="10" r="7" vectorEffect="non-scaling-stroke" className="stroke-underline" strokeDasharray="2.5 3" />
          <circle
            cx={x}
            cy="10"
            r="7.5"
            style={later(at * 160)}
            className="fill-ink opacity-0 transition-opacity duration-300 ease-[ease] group-hover/tile:opacity-100 group-hover/tile:delay-(--wait) still:transition-none"
          />
        </g>
      ))}
      <circle cx="100" cy="54" r="19" className="fill-ink" />
      <path d="M92.5 54.8l5.3 5.2 9.7-11.5" vectorEffect="non-scaling-stroke" className="stroke-paper" />
    </Drawing>
  )
}

const READERS = [[28, 12], [28, 64], [172, 12], [172, 64]]
function Source() {
  return (
    <Drawing>
      {READERS.map(([x, y]) => (
        <g key={`${x} ${y}`}>
          <path d={`M100 38L${x} ${y}`} vectorEffect="non-scaling-stroke" className="stroke-ring" />
          <path
            d={`M100 38L${x} ${y}`}
            pathLength="1"
            strokeDasharray="1 1.1"
            className={`stroke-ink [stroke-dashoffset:1.05] transition-[stroke-dashoffset] ${MOVES} group-hover/tile:[stroke-dashoffset:0]`}
          />
          <circle cx={x} cy={y} r="9" className="fill-raised stroke-underline" vectorEffect="non-scaling-stroke" strokeDasharray="2.5 3" />
          <circle
            cx={x}
            cy={y}
            r="9.5"
            className="fill-ink opacity-0 transition-opacity duration-300 ease-[ease] group-hover/tile:opacity-100 group-hover/tile:delay-350 still:transition-none"
          />
        </g>
      ))}
      <circle cx="100" cy="38" r="15" className="fill-ink" />
    </Drawing>
  )
}

const BLOCKS = Array.from({ length: 15 }, (_, index) => ({ x: 34 + (index % 5) * 27, y: 1 + Math.floor(index / 5) * 26 }))
/** The order in which the blocks rot. The others stay. */
const ROTS = [8, 3, 12, 9, 6, 13]
function Rot() {
  return (
    <Drawing>
      {BLOCKS.map(({ x, y }, at) => {
        const turn = ROTS.indexOf(at)
        return (
          <g key={at}>
            <rect x={x + 1} y={y + 1} width="20" height="20" rx="4" vectorEffect="non-scaling-stroke" strokeDasharray="2.5 3" className="stroke-underline" />
            <rect
              x={x}
              y={y}
              width="22"
              height="22"
              rx="5"
              style={turn >= 0 ? later(turn * 90) : undefined}
              className={`fill-ink transition-opacity duration-300 ease-[ease] still:transition-none ${turn >= 0 ? 'group-hover/tile:opacity-0 group-hover/tile:delay-(--wait)' : ''}`}
            />
          </g>
        )
      })}
    </Drawing>
  )
}

export const PICTURES: Record<string, ComponentType> = {
  'context-window': ContextWindow,
  entropy: Entropy,
  idempotent: Idempotent,
  'single-source-of-truth': Source,
  'software-rot': Rot,
}
