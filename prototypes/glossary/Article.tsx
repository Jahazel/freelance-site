import { Figure } from './figures'
import { SectionLines } from './SectionLines'
import { Prompts } from './Prompts'
import type { Term } from './terms'
import type { ReactNode } from 'react'

type Props = { term: Term; title: ReactNode; rises: boolean }

/** The text in one narrow column, with pictures between the paragraphs. */
export function Article({ term, title: titleBar, rises }: Props) {
  const hasPrompts = term.prompts.length > 0
  const ids = [...term.topics.map(({ id }) => id), ...(hasPrompts ? ['prompts'] : [])]
  return (
    <>
      {ids.length > 1 && <SectionLines ids={ids} />}
      {/* It has the same left and right edges as every other page. Only the text is narrower. */}
      <div className="@container relative wrap-anywhere">
        <div data-title className="contents">
          {titleBar}
        </div>
        <p className="mt-label max-w-text text-pretty text-quiet">{term.meaning}</p>
        {ids.length > 0 && <div className="mt-group border-t border-line" />}
        {/* It rises when the page opens, like the project pictures. */}
        <div className={`${ids.length ? 'mt-label' : ''} grid grid-cols-[minmax(0,1fr)] gap-y-section ${rises ? 'transition-transform delay-200 duration-1000 ease-rise starting:translate-y-[20svh] still:transition-none' : ''}`}>
          {term.topics.map(({ id, title, text, figure, caption, after }) => (
            <section key={id} id={id}>
              <h2 className="mb-label text-balance text-quiet">{title}</h2>
              <p className="max-w-text text-pretty">{text}</p>
              {figure && (
                <div className="mt-part">
                  <Figure name={figure} caption={caption} />
                </div>
              )}
              {after && <p className="mt-part max-w-text text-pretty">{after}</p>}
            </section>
          ))}
          {hasPrompts && (
            <section id="prompts">
              <h2 className="mb-label text-quiet">In a prompt</h2>
              <Prompts prompts={term.prompts} />
            </section>
          )}
        </div>
      </div>
    </>
  )
}
