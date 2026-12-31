import { useEffect, useRef, useState, type RefObject } from 'react'

type Props = {
  text: string
  selectWhenBlocked: RefObject<HTMLElement | null>
  label: string
  copiedLabel: string
  hiddenLabel: string
  announcement: string
  className: string
}

export function CopyButton({ text, selectWhenBlocked, label, copiedLabel, hiddenLabel, announcement, className }: Props) {
  const [copied, setCopied] = useState(false)
  const timer = useRef(0)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setCopied(false), 2000)
    } catch {
      if (selectWhenBlocked.current) window.getSelection()?.selectAllChildren(selectWhenBlocked.current)
    }
  }

  const face =
    'col-start-1 row-start-1 rounded-[3px] opacity-0 outline-offset-3 outline-ink transition-opacity duration-150 group-focus-visible/copy:text-ink group-focus-visible/copy:data-[shown=true]:outline data-[shown=true]:opacity-100'

  return (
    <>
      <button
        type="button"
        onClick={copy}
        className={`group/copy relative cursor-pointer whitespace-nowrap text-quiet outline-transparent transition-[color,scale] duration-150 ease-out select-none before:absolute active:scale-97 hover:text-ink still:transition-[color] still:active:scale-100 ${className}`}
      >
        <span data-shown={!copied} className={face}>
          {label}
          <span className="sr-only"> {hiddenLabel}</span>
        </span>
        <span aria-hidden="true" data-shown={copied} className={`text-ink ${face}`}>
          {copiedLabel}
        </span>
      </button>
      <span role="status" className="sr-only">
        {copied ? announcement : ''}
      </span>
    </>
  )
}
