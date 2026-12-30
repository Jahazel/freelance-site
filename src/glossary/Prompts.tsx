import { useRef } from 'react'
import { CopyButton } from '../CopyButton'
import type { Prompt } from './terms'

/** Monospace letters look larger than the site's font, so 13 px matches its 14 px. */
const MONO = 'font-mono text-[calc(13em/14)] leading-[calc(22/13)] tracking-normal'

export function Prompts({ prompts }: { prompts: Prompt[] }) {
  return (
    <ul className="border-b border-line">
      {prompts.map((prompt) => (
        <Row key={prompt.name} prompt={prompt} />
      ))}
    </ul>
  )
}

function Row({ prompt: { name, when, explanation, text } }: { prompt: Prompt }) {
  const words = useRef<HTMLParagraphElement>(null)
  return (
    <li className="relative grid grid-cols-[minmax(0,1fr)] gap-x-part gap-y-label border-t border-line py-part @2xl:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] @2xl:py-0">
      <div className="@2xl:py-part">
        <h3 className="font-semibold @max-2xl:pr-[9ch]">{name}</h3>
        <p>{when}</p>
        <p className="mt-near text-pretty text-quiet">{explanation}</p>
      </div>
      <div className="flex justify-between gap-x-part border-line @2xl:border-l @2xl:py-part @2xl:pl-part">
        <p ref={words} className={`min-w-0 text-pretty ${MONO}`}>
          {text}
        </p>
        <CopyButton
          text={text}
          selectWhenBlocked={words}
          label="[copy]"
          copiedLabel="[copied]"
          hiddenLabel={name}
          announcement="Copied"
          className={`grid h-fit w-[8ch] shrink-0 justify-items-end before:-inset-3 active:text-ink @max-2xl:absolute @max-2xl:top-part @max-2xl:right-0 ${MONO}`}
        />
      </div>
    </li>
  )
}
