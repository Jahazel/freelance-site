import type { ReactNode } from 'react'

export function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="mt-8 border-t border-line pt-1">
      <h2 className="mb-3.5 text-quiet">{title}</h2>
      {children}
    </section>
  )
}
