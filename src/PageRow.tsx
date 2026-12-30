import type { ReactNode } from 'react'
import { OpenLink } from './OpenLink'

type Props = { href: string; onOpen: () => void; name: string; detail: ReactNode; short: string }

export function PageRow({ href, onOpen, name, detail, short }: Props) {
  return (
    <div data-opens={href} className="@container">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 @min-[16rem]:flex-nowrap">
        <h3 data-glide="title" className="min-w-0 font-semibold text-pretty wrap-anywhere">
          <OpenLink href={href} onOpen={onOpen} className="link">
            <span className="link-text">{name}</span>
          </OpenLink>
        </h3>
        {detail}
      </div>
      <p className="mt-tight max-w-text text-pretty text-quiet">{short}</p>
    </div>
  )
}
