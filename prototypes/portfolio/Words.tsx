import type { CSSProperties, ReactNode } from 'react'

/** One word, or one link, that can appear by itself. `at` is its place in the reading order. */
export function Word({ at, children }: { at: number; children: ReactNode }) {
  return (
    <span data-word style={{ '--word': at } as CSSProperties}>
      {children}
    </span>
  )
}

/** Text as separate words. The spaces stay between them, so it wraps and copies like normal text. */
export function Words({ text, from }: { text: string; from: number }) {
  return text.split(/( +)/).map((part, index) =>
    part.trim() === '' ? part : (
      <Word key={index} at={from + index / 2}>
        {part}
      </Word>
    ),
  )
}
