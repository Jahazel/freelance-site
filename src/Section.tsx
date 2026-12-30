import type { ReactNode } from 'react'

export function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="mt-group border-t border-line pt-label">
      <h2 className="mb-label text-quiet">{title}</h2>
      {children}
    </section>
  )
}
