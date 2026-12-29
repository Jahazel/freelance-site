import { useEffect, useRef, useState, type RefObject } from 'react'
import type { Prompt } from './terms'

const words = ({ parts }: Prompt) => parts.map(({ say }) => say).join(' ')
const meaning = ({ parts }: Prompt) => parts.map(({ means }) => means).join(' ')

/** Typewriter letters look larger than the site's font, so 13 px matches its 14 px. */
const MONO = 'font-mono text-[calc(13em/14)] leading-[calc(22/13)] tracking-normal'

/** When the browser blocks copying, it selects the prompt instead, so it can be copied by hand. */
function Copy({ text, source }: { text: string; source: RefObject<HTMLElement | null> }) {
  const [copied, setCopied] = useState(false)
  const timer = useRef(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setCopied(false), 2000)
    } catch {
      if (source.current) window.getSelection()?.selectAllChildren(source.current)
    }
  }
  const face = 'col-start-1 row-start-1 opacity-0 transition-opacity duration-150 data-[shown=true]:opacity-100'
  return (
    <button
      type="button"
      onClick={copy}
      className={`relative grid h-fit w-[8ch] shrink-0 @max-2xl:absolute @max-2xl:top-part @max-2xl:right-0 cursor-pointer justify-items-end text-quiet transition-[color,scale] duration-150 ease-out select-none before:absolute before:-inset-3 active:scale-97 active:text-ink hover:text-ink still:transition-colors still:active:scale-100 ${MONO}`}
    >
      <span data-shown={!copied} className={face}>
        [copy]
      </span>
      <span aria-hidden data-shown={copied} className={`text-ink ${face}`}>
        [copied]
      </span>
      <span role="status" className="sr-only">
        {copied ? 'Copied' : ''}
      </span>
    </button>
  )
}

/**
 * Three levels on the left: the name is bold, when to use it is white, and what it asks is grey. The prompt is on the right.
 * The two sides stack when the page is narrow or its text is enlarged. Then Copy moves next to the name, so the prompt gets the full width.
 */
function Row({ prompt }: { prompt: Prompt }) {
  const text = useRef<HTMLParagraphElement>(null)
  return (
    <li className="relative grid grid-cols-[minmax(0,1fr)] gap-x-part gap-y-label border-t border-line py-part wrap-anywhere @2xl:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] @2xl:py-0">
      <div className="@2xl:py-part">
        <h3 className="font-semibold @max-2xl:pr-[9ch]">{prompt.name}</h3>
        <p>{prompt.when}</p>
        <p className="mt-near text-pretty text-quiet">{meaning(prompt)}</p>
      </div>
      <div className="flex justify-between gap-x-part border-line @2xl:border-l @2xl:py-part @2xl:pl-part">
        <p ref={text} className={`min-w-0 text-pretty ${MONO}`}>
          {words(prompt)}
        </p>
        <Copy text={words(prompt)} source={text} />
      </div>
    </li>
  )
}

export function Prompts({ prompts }: { prompts: Prompt[] }) {
  return (
    <ul className="border-b border-line">
      {prompts.map((prompt) => (
        <Row key={prompt.name} prompt={prompt} />
      ))}
    </ul>
  )
}
