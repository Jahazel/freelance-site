import { useState, type PointerEvent } from 'react'
import { OpenLink } from '../OpenLink'
import type { Page, Site } from '../pages'
import { RISE } from '../rise'
import { TitleBar } from '../TitleBar'
import { GLOSSARY } from './terms'
import { WallPicture } from './WallPicture'

type Props = { words: Site['words']; rises: boolean; onOpen: (page: Page) => void; onBack: () => void }

export function GlossaryPage({ words, rises, onOpen, onBack }: Props) {
  return (
    <article className="@container">
      <TitleBar title={GLOSSARY.name} onBack={onBack} />
      {words.length ? (
        <ul className={`mt-group grid gap-x-part gap-y-group sm:grid-cols-2 lg:grid-cols-3 ${rises ? RISE : ''}`}>
          {words.map((page) => (
            <li key={page.path} data-opens={page.path}>
              <Tile page={page} onOpen={() => onOpen(page)} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-group text-quiet">No words yet.</p>
      )}
    </article>
  )
}

function Tile({ page: { path, term }, onOpen }: { page: Site['words'][number]; onOpen: () => void }) {
  const [mouseVisits, setMouseVisits] = useState(0)
  const countVisit = ({ pointerType }: PointerEvent) => {
    if (pointerType === 'mouse') setMouseVisits((last) => last + 1)
  }
  return (
    <div onPointerEnter={countVisit}>
      <OpenLink href={path} onOpen={onOpen} className="group/tile block outline-transparent select-none [-webkit-touch-callout:none]">
        <span
          aria-hidden="true"
          className={`grid aspect-[4/3] place-items-center rounded-xl p-4 transition-opacity duration-300 ease-[ease] group-active/tile:opacity-70 group-active/tile:duration-100 ${term.wallPicture ? 'bg-raised' : 'border border-dashed border-ring/80'}`}
        >
          {term.wallPicture && <WallPicture name={term.wallPicture} mouseVisits={mouseVisits} />}
        </span>
        <span data-glide="title" className="mt-label block w-fit font-semibold wrap-anywhere decoration-2 underline-offset-4 group-focus-visible/tile:underline">
          {term.name}
        </span>
        <span className="mt-tight line-clamp-5 text-pretty wrap-anywhere text-quiet">{term.meaning}</span>
      </OpenLink>
    </div>
  )
}
