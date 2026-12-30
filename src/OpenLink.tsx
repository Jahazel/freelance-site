import type { ReactNode } from 'react'

type Props = { href: string; onOpen: () => void; label?: string; className: string; children: ReactNode }

export function OpenLink({ href, onOpen, label, className, children }: Props) {
  return (
    <a
      href={href}
      aria-label={label}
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
