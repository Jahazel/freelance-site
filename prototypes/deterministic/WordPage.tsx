import { Picture } from '../../src/glossary/Picture'
import { Prompts } from '../../src/glossary/Prompts'
import type { Term } from '../../src/glossary/terms'
import { RISE } from '../../src/rise'
import { SectionLines } from '../../src/SectionLines'
import { TitleBar } from '../../src/TitleBar'
import { Answers } from './Answers'
import { TOPICS } from './topics'

const IDS = [...TOPICS.map(({ id }) => id), 'prompts']

type Props = { term: Term; rises: boolean; onBack: () => void }

export function WordPage({ term: { name, meaning, prompts }, rises, onBack }: Props) {
  return (
    <>
      <SectionLines ids={IDS} />
      <article className="@container mx-auto max-w-2xl wrap-anywhere">
        <TitleBar title={name} onBack={onBack} />
        <p className="mt-label text-pretty text-quiet">{meaning}</p>
        <div className="mt-group border-t border-line" />
        <div className={`mt-label grid grid-cols-[minmax(0,1fr)] gap-y-section ${rises ? RISE : ''}`}>
          {TOPICS.map(({ id, title, paragraphs, picture, caption }) => (
            <section key={id} id={id} className="[&_figcaption]:text-center">
              <div>
                <h2 className="mb-label text-balance text-quiet">{title}</h2>
                <div className="grid gap-y-near">
                  {paragraphs.map((text) => (
                    <p key={text} className="text-pretty">
                      {text}
                    </p>
                  ))}
                </div>
              </div>
              {picture === 'answers' ? <Answers caption={caption} /> : <Picture name={picture} caption={caption} />}
            </section>
          ))}
          <section id="prompts">
            <h2 className="mb-label text-quiet">In a prompt</h2>
            <Prompts prompts={prompts} />
          </section>
        </div>
      </article>
    </>
  )
}
