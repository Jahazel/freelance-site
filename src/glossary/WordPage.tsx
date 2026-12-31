import { RISE } from '../rise'
import { SectionLines } from '../SectionLines'
import { TitleBar } from '../TitleBar'
import { Picture } from './Picture'
import { Prompts } from './Prompts'
import type { Term } from './terms'

const PROMPTS_WIDTH =
  '@2xl:w-[min(60rem,100cqw)] @2xl:justify-self-center lg:@2xl:w-[min(60rem,100cqw-2*(var(--spacing-section-lines)+var(--spacing-part)))]'

type Props = { term: Term; rises: boolean; onBack: () => void }

export function WordPage({ term: { name, meaning, topics, prompts }, rises, onBack }: Props) {
  const ids = topics.map(({ id }) => id)
  if (prompts.length > 0) ids.push('prompts')
  return (
    <>
      {ids.length > 1 && <SectionLines ids={ids} />}
      <div className="@container">
        <article className="mx-auto max-w-2xl wrap-anywhere">
          <TitleBar title={name} onBack={onBack} />
          <p className="mt-label text-pretty text-quiet">{meaning}</p>
          {ids.length > 0 && (
            <>
              <div className="mt-group border-t border-line" />
              <div className={`mt-label grid grid-cols-[minmax(0,1fr)] gap-y-section ${rises ? RISE : ''}`}>
                {topics.map(({ id, title, paragraphs, picture, caption }) => (
                  <section key={id} id={id}>
                    <h2 className="mb-label text-balance text-quiet">{title}</h2>
                    <div className="grid grid-cols-[minmax(0,1fr)] gap-y-near text-pretty">
                      {paragraphs.map((text) => (
                        <p key={text}>{text}</p>
                      ))}
                    </div>
                    {picture && <Picture name={picture} caption={caption} />}
                  </section>
                ))}
                {prompts.length > 0 && (
                  <section id="prompts" className={PROMPTS_WIDTH}>
                    <h2 className="mb-label text-quiet">In a prompt</h2>
                    <Prompts prompts={prompts} />
                  </section>
                )}
              </div>
            </>
          )}
        </article>
      </div>
    </>
  )
}
