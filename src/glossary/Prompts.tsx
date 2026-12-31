import { useRef } from 'react'
import { CopyButton } from '../CopyButton'
import type { Prompt } from './terms'

/** Monospace letters look larger than the site's font, so 13 px matches its 14 px. */
const MONO = 'font-mono text-[calc(13em/14)] leading-[calc(22/13)] tracking-normal'
/** Browsers round 13 px and 14 px text differently, so an empty letter of the name's size sets the baseline of the prompt and of [copy]. */
const PROMPT_ON_NAME_LINE = String.raw`items-baseline before:-mr-part before:content-['\200b']`
const COPY_ON_NAME_LINE = String.raw`items-baseline after:col-start-1 after:row-start-1 after:font-sans after:text-sm after:leading-[calc(22/14)] after:content-['\200b']`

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
    <li className="relative grid grid-cols-[minmax(0,1fr)] gap-x-part gap-y-label border-t border-line py-part @2xl:grid-cols-[15.3rem_minmax(0,1fr)] @2xl:py-0">
      <div className="@2xl:py-part">
        <h3 className="font-semibold @max-2xl:pr-[9ch]">{name}</h3>
        <p>{when}</p>
        <p className="mt-near text-pretty text-quiet">{explanation}</p>
      </div>
      <div className={`flex gap-x-part border-line @2xl:border-l @2xl:py-part @2xl:pl-part ${PROMPT_ON_NAME_LINE}`}>
        <p ref={words} className={`min-w-0 flex-1 text-pretty ${MONO}`}>
          {text}
        </p>
        <CopyButton
          text={text}
          selectWhenBlocked={words}
          label="[copy]"
          copiedLabel="[copied]"
          hiddenLabel={name}
          announcement="Copied"
          className={`grid h-fit w-[8ch] shrink-0 justify-items-end before:-inset-3 active:text-ink @max-2xl:absolute @max-2xl:top-part @max-2xl:right-0 ${MONO} ${COPY_ON_NAME_LINE}`}
        />
      </div>
    </li>
  )
}
