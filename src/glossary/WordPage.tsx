import { RISE } from '../rise'
import { SectionLines } from '../SectionLines'
import { TitleBar } from '../TitleBar'
import type { Term } from './terms'

type Props = { term: Term; rises: boolean; onBack: () => void }

export function WordPage({ term: { name, meaning, topics }, rises, onBack }: Props) {
  return (
    <>
      {topics.length > 1 && <SectionLines ids={topics.map(({ id }) => id)} />}
      <article className="@container wrap-anywhere">
        <TitleBar title={name} onBack={onBack} />
        <p className="mt-label max-w-text text-pretty text-quiet">{meaning}</p>
        {topics.length > 0 && (
          <>
            <div className="mt-group border-t border-line" />
            <div className={`mt-label grid gap-y-section ${rises ? RISE : ''}`}>
              {topics.map(({ id, title, text, secondParagraph }) => (
                <section key={id} id={id}>
                  <h2 className="mb-label max-w-text text-balance text-quiet">{title}</h2>
                  <p className="max-w-text text-pretty">{text}</p>
                  {secondParagraph && <p className="mt-near max-w-text text-pretty">{secondParagraph}</p>}
                </section>
              ))}
            </div>
          </>
        )}
      </article>
    </>
  )
}
