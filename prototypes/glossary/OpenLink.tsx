import type { ReactNode } from 'react'

type Props = { href: string; onOpen: () => void; label?: string; className: string; children: ReactNode }

/** A link that opens a page here. With a modifier key, the browser opens a new tab as usual. */
export function OpenLink({ href, onOpen, label, className, children }: Props) {
  return (
    <a
      href={href}
      aria-label={label}
      title={label}
      className={className}
      onClick={(event) => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
        event.preventDefault()
        onOpen()
      }}
    >
      {children}
    </a>
  )
}
