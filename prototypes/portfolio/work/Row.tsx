import type { ReactNode } from 'react'

/** A title on the left, and its date in grey on the right. */
export function Row({ date, children }: { date: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-x-6">
      <div data-glide="title" className="min-w-0 text-pretty wrap-anywhere">
        {children}
      </div>
      <p data-glide="date" className="shrink-0 whitespace-nowrap text-quiet">
        {date}
      </p>
    </div>
  )
}
