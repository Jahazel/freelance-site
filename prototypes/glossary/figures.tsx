import { useState, type CSSProperties, type ReactNode } from 'react'

/** Example results, not real data. */
const FORGOTTEN = new Set([2, 4, 9, 12, 13, 18])
const COMMITS = 20

const RULES = [
  { name: 'Ask', file: 'AGENTS.md', rule: 'Format the code before every commit.', kept: [true, true, false, true, false] },
  { name: 'Shout', file: 'AGENTS.md', rule: 'ALWAYS format the code before EVERY commit. This is MANDATORY.', kept: [true, false, true, true, true] },
  { name: 'Script', file: 'Commit hook', rule: 'npm run format', kept: [true, true, true, true, true] },
]

const SORTED = [
  { answer: 'Yes', owner: 'Script', steps: ['Is every image under 500 KB?', 'Does the PR title fit the format?', 'Add up today’s orders'] },
  { answer: 'No', owner: 'Agent', steps: ['Are the function names clear?', 'Which bugs should delay the release?', 'Write a friendly summary'] },
]

type State = 'kept' | 'missed' | 'waiting'

/** Its lines are 1.1 px at every size, like the site's icons. */
function Mark({ state }: { state: State }) {
  const show = (on: boolean) => `transition-[opacity,scale] duration-300 ease-out still:transition-none ${on ? '' : 'scale-75 opacity-0'}`
  return (
    <svg viewBox="-14 -14 28 28" className="block w-full fill-none [&_*]:origin-center" strokeWidth="1.1">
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

/** The picture on the glossary wall. */
export function Tile() {
  return (
    <div className="grid w-[85%] gap-y-[12%]">
      {[RULES[0], RULES[2]].map(({ name, kept }) => (
        <div key={name} className="grid grid-cols-5 gap-x-[6%]">
          {kept.map((on, i) => (
            <Mark key={i} state={on ? 'kept' : 'missed'} />
          ))}
        </div>
      ))}
    </div>
  )
}

/** Drag to make more commits. The first column misses some, the second never does. */
function Commits() {
  const [made, setMade] = useState(10)
  const columns = [
    { place: 'In AGENTS.md', who: 'The model decides', misses: FORGOTTEN },
    { place: 'In a script', who: 'Code runs it', misses: new Set<number>() },
  ]
  return (
    <div className="w-full max-w-md">
      <label className="flex items-center gap-x-label">
        <span className="text-quiet">commits</span>
        <input
          type="range"
          min={1}
          max={COMMITS}
          value={made}
          onChange={(event) => setMade(Number(event.target.value))}
          className="range -my-4 min-w-0 flex-1"
          style={{ '--fill': `${((made - 1) / (COMMITS - 1)) * 100}%` } as CSSProperties}
        />
        <span className="w-[2ch] text-right tabular-nums">{made}</span>
      </label>
      <div className="mt-part grid grid-cols-2 gap-x-group">
        {columns.map(({ place, who, misses }) => (
          <div key={place}>
            <div aria-hidden className="grid grid-cols-5 gap-near">
              {Array.from({ length: COMMITS }, (_, i) => (
                <Mark key={i} state={i >= made ? 'waiting' : misses.has(i) ? 'missed' : 'kept'} />
              ))}
            </div>
            <p className="mt-label">{place}</p>
            <p className="text-quiet">{who}</p>
            <p className="text-quiet tabular-nums">
              {made - [...misses].filter((i) => i < made).length} of {made}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}

/** Three ways to give the same rule. */
function Louder() {
  const [picked, setPicked] = useState(1)
  const { file, rule, kept } = RULES[picked]
  return (
    <div className="flex w-full max-w-80 flex-col items-center gap-y-part">
      <div className="flex min-h-24 w-full flex-col rounded-lg bg-raised p-label">
        <p className="text-quiet">{file}</p>
        <p className="mt-tight text-pretty">{rule}</p>
      </div>
      <div role="img" aria-label={`Followed ${kept.filter(Boolean).length} of 5 times`} className="grid w-52 grid-cols-5 gap-x-label">
        {kept.map((on, i) => (
          <Mark key={i} state={on ? 'kept' : 'missed'} />
        ))}
      </div>
      <div role="group" aria-label="Version of the rule" className="relative grid max-w-full grid-cols-3 rounded-full bg-raised p-1">
        <span
          aria-hidden
          className="absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/3)] rounded-full bg-ring transition-[translate] duration-300 ease-glide still:transition-none"
          style={{ translate: `${picked * 100}% 0` }}
        />
        {RULES.map(({ name }, i) => (
          <button
            key={name}
            type="button"
            aria-pressed={i === picked}
            onClick={() => setPicked(i)}
            className={`relative cursor-pointer rounded-full px-[min(1rem,4cqw)] py-tight transition-colors duration-300 select-none before:absolute before:-inset-y-2 before:inset-x-0 active:text-ink active:duration-100 ${i === picked ? '' : 'text-quiet hover:text-ink'}`}
          >
            {name}
          </button>
        ))}
      </div>
    </div>
  )
}

/** One question sends each step to a script or to the agent. */
function Sort() {
  return (
    <div className="w-full max-w-md">
      <p className="mx-auto w-fit rounded-lg bg-raised px-label py-near text-center">Can you write exact steps for it?</p>
      <svg aria-hidden viewBox="0 0 100 28" preserveAspectRatio="none" className="block h-7 w-full fill-none stroke-underline">
        <path d="M50 0V14M24 28V14H76V28" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="grid grid-cols-2 gap-x-near">
        {SORTED.map(({ answer, owner, steps }) => (
          <div key={answer}>
            <p className="mt-tight text-center">
              <span className="text-quiet">{answer}:</span> {owner}
            </p>
            <ul className="mt-near grid gap-y-near">
              {steps.map((step) => (
                <li key={step} className="grid min-h-16 place-items-center rounded-lg bg-raised p-near text-center text-balance text-quiet">
                  {step}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  )
}

/** The owner's own example: a total that subtracts instead of adding. */
function Correct() {
  const [fixed, setFixed] = useState(false)
  return (
    <div className="flex w-full max-w-96 flex-col items-center gap-y-part">
      <div className="grid w-full grid-cols-3 gap-x-near" aria-live="polite">
        {[1, 2, 100].map((run) => (
          <div key={run} className="rounded-lg bg-raised py-label text-center tabular-nums">
            <p className="text-quiet">run {run}</p>
            <p className="mt-tight">10 + 20</p>
            <p>= {fixed ? '30' : '−10'}</p>
          </div>
        ))}
      </div>
      <button type="button" role="switch" aria-checked={fixed} onClick={() => setFixed(!fixed)} className="group/switch relative flex select-none before:absolute before:-inset-3 cursor-pointer items-center gap-x-label">
        <span className="text-quiet transition-colors duration-300 group-hover/switch:text-ink group-active/switch:text-ink group-active/switch:duration-100">Fix the bug</span>
        <span className={`h-5 w-9 rounded-full p-0.5 transition-colors duration-300 ${fixed ? 'bg-ink' : 'bg-ring'}`}>
          <span className={`block size-4 rounded-full bg-paper transition-[translate] duration-300 ease-glide still:transition-none ${fixed ? 'translate-x-4' : ''}`} />
        </span>
      </button>
    </div>
  )
}

const FIGURES = { commits: Commits, louder: Louder, sort: Sort, correct: Correct }
export type FigureName = keyof typeof FIGURES

export function Frame({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`@container grid grid-cols-[minmax(0,1fr)] place-items-center rounded-xl border border-dashed border-ring/80 p-inset ${className}`}>{children}</div>
}

export function Figure({ name, caption, className }: { name: FigureName; caption?: string; className?: string }) {
  const Drawing = FIGURES[name]
  return (
    <figure>
      <Frame className={className}>
        <Drawing />
      </Frame>
      {caption && <figcaption className="mt-label text-quiet">{caption}</figcaption>}
    </figure>
  )
}
