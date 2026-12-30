import { useEffect, useEffectEvent, useRef, useState, type CSSProperties } from 'react'
import { flushSync } from 'react-dom'
import { Activity } from './activity/Activity'
import type { Week } from './activity/weeks'
import { Contact } from './Contact'
import type { Content, Project } from './content'
import { Corner } from './Corner'
import { head } from './head'
import { Intro } from './Intro'
import { ProjectPage } from './project/ProjectPage'
import { SectionLines } from './SectionLines'
import { midway, swap, type Midway } from './swap'
import { useTheme } from './theme/useTheme'
import { Work } from './Work'

const HOME_SECTIONS = ['work', 'activity', 'contact']

type HomeEntry = { scroll: number }
type ProjectEntry = { fromHome: true }

type Props = { content: Content; weeks: Week[]; base?: string }

export function App({ content, weeks, base = '/' }: Props) {
  const { theme, toggle } = useTheme()
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  const { projects } = content
  const pathOf = (project: Project) => `${base}${project.slug}`
  const here = () => {
    // Some hosts add a slash at the end, or keep `.html`.
    const path = location.pathname.replace(/(\.html|\/)$/, '')
    return projects.find((project) => pathOf(project) === path)
  }

  const [project, setProject] = useState(here)
  const [moved, setMoved] = useState<Midway | null>(null)
  const shown = useRef(project)

  const inList = (name: string) => document.querySelector(`[data-project="${CSS.escape(name)}"]`)
  const inPage = () => document.querySelector('article')

  const show = (next: Project | undefined, top: number) => {
    const leaving = shown.current
    if (next === leaving) return
    shown.current = next
    const from = midway()
    const change = () => {
      flushSync(() => {
        setProject(next)
        setMoved(from)
      })
      scrollTo({ top, behavior: 'instant' })
      if (leaving && !next) inList(leaving.name)?.querySelector('a')?.focus({ preventScroll: true })
    }
    const row = () => inList((next ?? leaving)!.name)
    swap(change, leaving ? inPage : row, next ? inPage : row, from)
  }
  const onPopState = useEffectEvent(() => {
    const next = here()
    show(next, next ? 0 : ((history.state as HomeEntry | null)?.scroll ?? 0))
  })

  useEffect(() => {
    const { title, description } = head(project)
    document.title = title
    document.querySelector('meta[name="description"]')?.setAttribute('content', description)
  }, [project])

  useEffect(() => {
    history.scrollRestoration = 'manual'
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  const open = (next: Project) => {
    history.replaceState({ scroll: scrollY } satisfies HomeEntry, '')
    history.pushState({ fromHome: true } satisfies ProjectEntry, '', pathOf(next))
    show(next, 0)
  }
  const back = () => {
    if (!shown.current) return
    if ((history.state as ProjectEntry | null)?.fromHome) return history.back()
    history.pushState(null, '', base)
    show(undefined, 0)
  }

  return (
    <div className="overflow-x-clip">
      <Corner theme={theme} toggle={toggle} enters={!moved && !project} />
      <main
        className={`mx-auto max-w-[calc(820px+2*var(--spacing-side))] px-[max(var(--spacing-side),env(safe-area-inset-left),env(safe-area-inset-right))] pt-[max(var(--spacing-page),calc(env(safe-area-inset-top)+var(--spacing-section)))] text-sm leading-[calc(22/14)] tracking-[-0.005em] ${project ? 'pb-end' : 'pb-section'}`}
      >
        <div
          key={project?.slug ?? 'home'}
          data-page
          className={
            moved
              ? 'transition-opacity delay-(--delay) duration-450 ease-[ease] starting:opacity-(--opacity) still:transition-none'
              : 'enter'
          }
          style={moved ? ({ '--opacity': moved.opacity, '--delay': `${moved.delay}ms` } as CSSProperties) : undefined}
        >
          {project ? (
            <ProjectPage project={project} onBack={back} />
          ) : (
            <>
              <SectionLines ids={HOME_SECTIONS} />
              <Intro profiles={content.profiles} />
              <Work projects={projects} pathOf={pathOf} onOpen={open} />
              <Activity weeks={weeks} fills={!moved && !still} theme={theme} />
              <Contact email={content.email} />
            </>
          )}
        </div>
      </main>
    </div>
  )
}
