import { Tile } from './figures'
import { OpenLink } from './OpenLink'
import type { Term } from './terms'

type Props = { terms: Term[]; rises: boolean; hrefOf: (term: Term) => string; onOpen: (term: Term) => void }

/** A wall of pictures. Each one opens its term's page. The wall rises when it opens from the main page, like the project pictures. */
export function Wall({ terms, rises, hrefOf, onOpen }: Props) {
  if (!terms.length) return <p className="mt-group text-quiet">No words yet.</p>
  return (
    <ul
      className={`mt-group grid gap-x-part gap-y-group sm:grid-cols-2 lg:grid-cols-3 ${
        rises ? 'transition-transform delay-200 duration-1000 ease-rise starting:translate-y-[20svh] still:transition-none' : ''
      }`}
    >
      {terms.map((term) => (
        <li key={term.slug} data-open={term.slug}>
          <OpenLink href={hrefOf(term)} onOpen={() => onOpen(term)} className="group/tile block select-none [-webkit-touch-callout:none]">
            <span
              aria-hidden
              className={`grid aspect-[4/3] place-items-center rounded-xl p-4 transition-opacity duration-300 ease-[ease] group-hover/tile:opacity-70 group-active/tile:opacity-70 group-active/tile:duration-100 ${term.tile ? 'bg-raised' : 'border border-dashed border-ring/80'}`}
            >
              {term.tile && <Tile />}
            </span>
            {/* As wide as its text, so it keeps its shape while it glides. */}
            <span data-glide="title" className="mt-label block w-fit font-semibold wrap-anywhere">
              {term.name}
            </span>
            <span className="mt-tight line-clamp-5 text-pretty text-quiet">{term.meaning}</span>
          </OpenLink>
        </li>
      ))}
    </ul>
  )
}
