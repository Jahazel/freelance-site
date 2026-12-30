import { useState, type CSSProperties } from 'react'
import { Activity } from '../../src/activity/Activity'
import type { Week } from '../../src/activity/weeks'
import { Contact } from '../../src/Contact'
import type { Content } from '../../src/content'
import { Corner } from './Corner'
import { Intro } from '../../src/Intro'
import { useNavigation } from '../../src/navigation'
import { Notes } from '../../src/Notes'
import { siteOf } from '../../src/pages'
import { ProjectPage } from '../../src/project/ProjectPage'
import { SectionLines } from '../../src/SectionLines'
import { useTheme } from '../../src/theme/useTheme'
import { ToTop } from '../../src/ToTop'
import { Work } from '../../src/Work'
import { GlossaryPage } from './GlossaryPage'
import { WordPage as EmptyWordPage } from '../../src/glossary/WordPage'
import { WordPage } from './WordPage'

const HOME_SECTIONS = ['work', 'notes', 'activity', 'contact']

type Props = { content: Content; weeks: Week[]; base: string }

export function App({ content, weeks, base }: Props) {
  const { theme, toggle } = useTheme()
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  const [site] = useState(() => siteOf(content, base))
  const { page, arrival, open, back, goHome } = useNavigation(site)
  const isHome = page.kind === 'home'
  const rises = arrival?.rises ?? false

  const corner = {
    theme,
    toggle,
    home: { href: site.home.path, onOpen: goHome },
    hasHome: !isHome && page.parent !== site.home,
    enters: !arrival && isHome,
  }

  return (
    <div className="overflow-x-clip">
      <Corner {...corner} delay={arrival?.from.delay ?? 0} />
      <main
        className={`mx-auto max-w-[calc(820px+2*var(--spacing-side))] px-[max(var(--spacing-side),env(safe-area-inset-left),env(safe-area-inset-right))] pt-[max(var(--spacing-page),calc(env(safe-area-inset-top)+var(--spacing-section)))] text-sm leading-[calc(22/14)] tracking-[-0.005em] ${isHome ? 'pb-section' : 'pb-end'}`}
      >
        <div
          key={page.path}
          data-page={page.path}
          className={
            arrival
              ? 'transition-opacity delay-(--delay) duration-450 ease-[ease] starting:opacity-(--opacity) still:transition-none'
              : isHome || page.kind === 'project'
                ? 'enter'
                : ''
          }
          style={arrival ? ({ '--opacity': arrival.from.opacity, '--delay': `${arrival.from.delay}ms` } as CSSProperties) : undefined}
        >
          {page.kind === 'home' && (
            <>
              <SectionLines ids={HOME_SECTIONS} />
              <Intro profiles={content.profiles} />
              <Work pages={site.projects} onOpen={open} />
              <Notes count={site.words.length} href={site.glossary.path} onOpen={() => open(site.glossary)} />
              <Activity weeks={weeks} fills={!arrival && !still} theme={theme} />
              <Contact email={content.email} />
            </>
          )}
          {page.kind === 'project' && <ProjectPage project={page.project} onBack={back} />}
          {page.kind === 'glossary' && <GlossaryPage words={site.words} rises={rises} onOpen={open} onBack={back} />}
          {page.kind === 'word' && !page.term.topics.length && (
            <div className="mx-auto max-w-2xl">
              <EmptyWordPage term={page.term} rises={rises} onBack={back} />
            </div>
          )}
          {page.kind === 'word' && page.term.topics.length > 0 && <WordPage term={page.term} rises={rises} onBack={back} />}
          {!isHome && <ToTop />}
        </div>
      </main>
    </div>
  )
}
