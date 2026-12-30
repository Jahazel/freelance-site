import { useState, type CSSProperties } from 'react'
import { Mark } from '../Mark'

const VERSIONS = [
  { name: 'Ask', file: 'AGENTS.md', rule: 'Format the code before every commit.', kept: [true, true, false, true, false] },
  {
    name: 'Shout',
    file: 'AGENTS.md',
    rule: 'ALWAYS format the code before EVERY commit. This is MANDATORY.',
    kept: [true, false, true, true, true],
  },
  { name: 'Script', file: 'Commit hook', rule: 'npm run format', kept: [true, true, true, true, true] },
]

export function Rule() {
  const [picked, setPicked] = useState(1)
  const { file, rule, kept } = VERSIONS[picked]
  return (
    <div className="flex w-full max-w-80 flex-col items-center gap-y-part">
      <div className="flex min-h-24 w-full flex-col rounded-lg bg-raised p-label @max-[12rem]:p-near">
        <p className="text-quiet">{file}</p>
        <p className="mt-tight text-pretty">{rule}</p>
      </div>
      <div className="relative grid w-52 max-w-full grid-cols-5 gap-x-label @max-[12rem]:gap-x-near">
        {kept.map((on, index) => (
          <Mark key={index} state={on ? 'kept' : 'missed'} />
        ))}
        <p role="status" className="sr-only">
          {`Followed ${kept.filter(Boolean).length} of 5 times`}
        </p>
      </div>
      <div role="group" aria-label="Version of the rule" className="relative grid max-w-full grid-cols-3 rounded-[1.25rem] bg-raised p-1 @max-[12rem]:grid-cols-1">
        <span
          aria-hidden="true"
          className="absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/3)] translate-x-[calc(var(--picked)*100%)] rounded-full bg-ring @max-[12rem]:bottom-auto @max-[12rem]:h-[calc((100%-0.5rem)/3)] @max-[12rem]:w-[calc(100%-0.5rem)] @max-[12rem]:translate-x-0 @max-[12rem]:translate-y-[calc(var(--picked)*100%)] transition-[translate] duration-300 ease-glide still:transition-none"
          style={{ '--picked': picked } as CSSProperties}
        />
        {VERSIONS.map(({ name }, index) => (
          <button
            key={name}
            type="button"
            aria-pressed={index === picked}
            onClick={() => setPicked(index)}
            className={`relative cursor-pointer rounded-full px-[min(1rem,4cqw)] py-tight transition-colors duration-300 ease-[ease] select-none before:absolute before:inset-x-0 before:-inset-y-2 @max-[12rem]:before:inset-y-0 active:text-ink active:duration-100 ${index === picked ? '' : 'text-quiet hover:text-ink'}`}
          >
            {name}
          </button>
        ))}
      </div>
    </div>
  )
}
