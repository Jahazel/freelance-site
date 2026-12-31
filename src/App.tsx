import { useState, type CSSProperties } from 'react'
import { Activity } from './activity/Activity'
import type { Week } from './activity/weeks'
import { Contact } from './Contact'
import type { Content } from './content'
import { Corner } from './Corner'
import { GlossaryPage } from './glossary/GlossaryPage'
import { WordPage } from './glossary/WordPage'
import { Intro } from './Intro'
import { useNavigation } from './navigation'
import { Notes } from './Notes'
import { siteOf } from './pages'
import { ProjectPage } from './project/ProjectPage'
import { SectionLines } from './SectionLines'
import { useTheme } from './theme/useTheme'
import { ToTop } from './ToTop'
import { Work } from './Work'

const HOME_SECTIONS = ['work', 'notes', 'activity', 'contact']

type Props = { content: Content; weeks: Week[]; base?: string }

export function App({ content, weeks, base = '/' }: Props) {
  const { theme, toggle } = useTheme()
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  const [site] = useState(() => siteOf(content, base))
  const { page, arrival, open, back, goHome } = useNavigation(site)
  const isHome = page.kind === 'home'
  const rises = arrival?.rises ?? false

  return (
    <div className="overflow-x-clip">
      <Corner
        theme={theme}
        toggle={toggle}
        home={{ href: site.home.path, onOpen: goHome }}
        hasHome={!isHome && page.parent !== site.home}
        enters={!arrival && isHome}
        delay={arrival?.from.delay ?? 0}
      />
      <main
        className={`mx-auto px-[max(var(--spacing-side),env(safe-area-inset-left),env(safe-area-inset-right))] pt-[max(var(--spacing-page),calc(env(safe-area-inset-top)+var(--spacing-section)))] text-sm leading-[calc(22/14)] tracking-[-0.005em] ${page.kind === 'word' ? '' : 'max-w-[calc(820px+2*var(--spacing-side))]'} ${isHome ? 'pb-section' : 'pb-end'}`}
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
          {page.kind === 'word' && <WordPage term={page.term} rises={rises} onBack={back} />}
          {!isHome && <ToTop />}
        </div>
      </main>
    </div>
  )
}
