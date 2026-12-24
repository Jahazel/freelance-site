import type { CSSProperties, ReactNode } from 'react'

export function Word({ at, children }: { at: number; children: ReactNode }) {
  return (
    <span data-word style={{ '--word': at } as CSSProperties}>
      {children}
    </span>
  )
}

export function Words({ text, from }: { text: string; from: number }) {
  return text.split(/( +)/).map((part, index) =>
    part.trim() === '' ? part : (
      <Word key={index} at={from + index / 2}>
        {part}
      </Word>
    ),
  )
}
