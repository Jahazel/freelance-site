import { useEffect, useRef, useState, type RefObject } from 'react'

type Props = { email: string; address: RefObject<HTMLElement | null> }

export function CopyButton({ email, address }: Props) {
  const [copied, setCopied] = useState(false)
  const timer = useRef(0)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  async function copy() {
    try {
      await navigator.clipboard.writeText(email)
      setCopied(true)
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setCopied(false), 2000)
    } catch {
      if (address.current) window.getSelection()?.selectAllChildren(address.current)
    }
  }

  const face =
    'col-start-1 row-start-1 opacity-0 transition-opacity duration-150 data-[shown=true]:opacity-100'

  return (
    <>
      <button
        type="button"
        onClick={copy}
        className="relative inline-grid cursor-pointer justify-items-start whitespace-nowrap text-quiet transition-[color,scale] duration-150 ease-out select-none before:absolute before:-inset-x-2 before:-inset-y-2.5 active:scale-97 hover:text-ink still:transition-colors still:active:scale-100"
      >
        <span data-shown={!copied} className={face}>
          Copy<span className="sr-only"> email address</span>
        </span>
        <span aria-hidden="true" data-shown={copied} className={`text-ink ${face}`}>
          Copied
        </span>
      </button>
      <span role="status" className="sr-only">
        {copied ? 'Email address copied' : ''}
      </span>
    </>
  )
}
