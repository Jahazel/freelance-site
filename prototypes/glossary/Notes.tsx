import { Section } from '../../src/Section'
import { OpenLink } from './OpenLink'

export function Notes({ count, href, onOpen }: { count: number; href: string; onOpen: () => void }) {
  return (
    <Section id="notes" title="Notes">
      <div data-open="glossary" className="flex items-baseline justify-between gap-x-6">
        <h3 data-glide="title" className="font-semibold">
          <OpenLink href={href} onOpen={onOpen} className="link">
            <span className="link-text">Glossary</span>
          </OpenLink>
        </h3>
        <p className="shrink-0 text-quiet">{count} {count === 1 ? 'word' : 'words'}</p>
      </div>
      <p className="mt-tight max-w-text text-pretty text-quiet">Useful words, explained simply.</p>
    </Section>
  )
}
