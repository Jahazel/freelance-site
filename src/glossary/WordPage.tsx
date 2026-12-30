import { RISE } from '../rise'
import { SectionLines } from '../SectionLines'
import { TitleBar } from '../TitleBar'
import { Picture } from './Picture'
import { Prompts } from './Prompts'
import type { Term } from './terms'

type Props = { term: Term; rises: boolean; onBack: () => void }

export function WordPage({ term: { name, meaning, topics, prompts }, rises, onBack }: Props) {
  const ids = topics.map(({ id }) => id)
  if (prompts.length > 0) ids.push('prompts')
  return (
    <>
      {ids.length > 1 && <SectionLines ids={ids} />}
      <article className="@container wrap-anywhere">
        <TitleBar title={name} onBack={onBack} />
        <p className="mt-label max-w-text text-pretty text-quiet">{meaning}</p>
        {ids.length > 0 && (
          <>
            <div className="mt-group border-t border-line" />
            <div className={`mt-label grid grid-cols-[minmax(0,1fr)] gap-y-section ${rises ? RISE : ''}`}>
              {topics.map(({ id, title, text, picture, caption, secondParagraph }) => (
                <section key={id} id={id}>
                  <h2 className="mb-label text-balance text-quiet">{title}</h2>
                  <p className="max-w-text text-pretty">{text}</p>
                  {picture && <Picture name={picture} caption={caption} />}
                  {secondParagraph && (
                    <p className={`max-w-text text-pretty ${picture ? 'mt-part' : 'mt-near'}`}>{secondParagraph}</p>
                  )}
                </section>
              ))}
              {prompts.length > 0 && (
                <section id="prompts">
                  <h2 className="mb-label text-quiet">In a prompt</h2>
                  <Prompts prompts={prompts} />
                </section>
              )}
            </div>
          </>
        )}
      </article>
    </>
  )
}
