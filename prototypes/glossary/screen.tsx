import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { Activity } from '../../src/activity/Activity'
import { ACTIVITY } from '../../src/activity/weeks'
import { CONTENT } from '../../src/content'
import { midway, swap, type Midway } from '../../src/swap'
import { Work } from '../../src/Work'
import './screen.css'
import { Article } from './Article'
import { Intro } from './Intro'
import { Notes } from './Notes'
import { SectionLines } from './SectionLines'
import { CASES } from './cases'
import { Contact } from './Contact'
import { Corner } from './Corner'
import { ProjectPage } from './ProjectPage'
import { TitleBar } from './TitleBar'
import { ToTop } from './ToTop'
import { Wall } from './Wall'
import { readView, termOf, type FrameMessage, type Page, type ScreenMessage, type View } from './view'

const HOME_SECTIONS = ['work', 'notes', 'activity', 'contact']

const tell = (message: ScreenMessage) => window.parent.postMessage(message, location.origin)

/** `depth` counts the steps from the main page, when the visit went through it. `inside` means the page was opened from another page here, so Back can use the browser's history. */
type Entry = { inside?: true; depth?: number; scroll?: number }
type Place = { page: Page; term: string }
/** How the page arrives: with the site's load motion, at once, or fading in from where the last change had come to. */
type Arrival = 'load' | 'instant' | Midway

const placeOf = (view: View): Place => ({ page: view.page, term: termOf(view)?.slug ?? view.term })

const PARENT = { term: 'glossary', glossary: 'home', project: 'home', home: 'home' } as const
const TITLE = '::view-transition-group(project-title)'

/** The name that both pages show, so it can glide between them. */
function shared(a: Place, b: Place) {
  const pages = [a.page, b.page]
  if (pages.includes('project')) return pages.includes('home') ? 'project' : null
  if (!pages.includes('glossary')) return null
  return pages.includes('home') ? 'glossary' : (a.page === 'term' ? a : b).term
}
const PROJECT = CONTENT.projects[0]
const opener = (name: string) =>
  document.querySelector(name === 'project' ? `[data-project="${CSS.escape(PROJECT.name)}"]` : `[data-open="${CSS.escape(name)}"]`)
const find = (page: Page, name: string | null) => {
  if (!name) return null
  const isOwnTitle = page === 'term' || page === 'project' || (page === 'glossary' && name === 'glossary')
  return isOwnTitle ? document.querySelector('[data-title]') : opener(name)
}

/** A title that is still moving when its page leaves fades out from where it is. */
function holdTitle(from: Midway) {
  const title = document.querySelector<HTMLElement>('[data-glide][style*="view-transition-name"]')
  const transform = from.places.get(TITLE)
  if (!title || !transform || transform === 'none') return
  const { e, f } = new DOMMatrix(transform)
  const { left, top } = title.getBoundingClientRect()
  title.style.translate = `${e - left}px ${f - top}px`
}

function Screen() {
  const [view, setView] = useState(readView)
  const [arrival, setArrival] = useState<Arrival>('load')
  const [rises, setRises] = useState(false)
  const shown = useRef(placeOf(view))
  const gliding = useRef<string | null>(null)
  const { page } = view
  const terms = CASES[view.data]
  const term = termOf(view)
  const still = view.reducedMotion || matchMedia('(prefers-reduced-motion: reduce)').matches

  const show = (next: Place, top: number, instant = view.reducedMotion) => {
    const leaving = shown.current
    if (next.page === leaving.page && next.term === leaving.term) return
    shown.current = next
    const name = shared(leaving, next)
    const from = midway()
    if (gliding.current !== name) {
      holdTitle(from)
      from.places.clear()
    }
    gliding.current = name
    for (const part of document.querySelectorAll<HTMLElement>('[data-glide]')) part.style.viewTransitionName = ''
    const change = () => {
      flushSync(() => {
        setView((old) => ({ ...old, ...next }))
        setArrival(instant ? 'instant' : from)
        setRises(!instant && next.page !== 'home' && PARENT[next.page] === leaving.page)
      })
      scrollTo({ top, behavior: 'instant' })
      const link = next.page === 'home' ? opener(leaving.page === 'project' ? 'project' : 'glossary') : next.page === 'glossary' && leaving.page === 'term' ? opener(name!) : null
      if (!link) return
      const { top: y, bottom } = link.getBoundingClientRect()
      if (next.page === 'glossary' && (y < 0 || bottom > innerHeight)) link.scrollIntoView({ block: 'center', behavior: 'instant' })
      link.querySelector<HTMLElement>('a')?.focus({ preventScroll: true })
    }
    tell({ type: 'page', ...next })
    if (instant) change()
    else swap(change, () => find(leaving.page, name), () => find(next.page, name), from)
  }

  const urlOf = ({ page, term }: Place) => {
    const params = new URLSearchParams(location.search)
    params.delete('at')
    params.set('page', page)
    params.set('term', term)
    return `?${params}`
  }
  const open = (next: Place) => {
    const here = history.state as Entry | null
    const steps = shown.current.page === 'home' ? 0 : here?.depth
    history.replaceState({ ...here, scroll: scrollY } satisfies Entry, '')
    history.pushState({ inside: true, depth: steps === undefined ? undefined : steps + 1 } satisfies Entry, '', urlOf(next))
    show(next, 0)
  }
  const back = () => {
    const { page: from, term } = shown.current
    if (from === 'home') return
    if ((history.state as Entry | null)?.inside) return history.back()
    const parent = { page: PARENT[from], term }
    history.pushState(null, '', urlOf(parent))
    show(parent, 0)
  }

  const goHome = () => {
    if (shown.current.page === 'home') return
    const depth = (history.state as Entry | null)?.depth
    if (depth) return history.go(-depth)
    const home: Place = { page: 'home', term: shown.current.term }
    history.pushState(null, '', urlOf(home))
    show(home, 0)
  }

  const onPopState = useEffectEvent((event: PopStateEvent) => {
    show(placeOf({ ...readView(), data: view.data }), (event.state as Entry | null)?.scroll ?? 0)
  })
  const onMessage = useEffectEvent((event: MessageEvent<FrameMessage>) => {
    if (event.origin !== location.origin) return
    if (event.data?.type === 'view') {
      const settings = event.data.view
      // Only new content can change the open word. Otherwise the page stays as it is, because a page change may be about to start.
      const word = settings.data === view.data ? null : placeOf({ ...settings, ...shown.current }).term
      if (word !== null) shown.current = { ...shown.current, term: word }
      setView((old) => ({ ...settings, page: old.page, term: word ?? old.term }))
    }
    if (event.data?.type === 'open') {
      const next = { page: event.data.page, term: shown.current.term }
      history.replaceState(null, '', urlOf(next))
      show(next, 0)
    }
  })
  useEffect(() => {
    history.scrollRestoration = 'manual'
    window.addEventListener('popstate', onPopState)
    window.addEventListener('message', onMessage)
    return () => {
      window.removeEventListener('popstate', onPopState)
      window.removeEventListener('message', onMessage)
    }
  }, [])
  useEffect(() => {
    document.documentElement.dataset.theme = view.light ? 'light' : 'dark'
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', view.light ? '#fcfcfc' : '#0e0e0e')
  }, [view.light])
  // A link can open the page at one section.
  useLayoutEffect(() => {
    document.getElementById(new URLSearchParams(location.search).get('at') ?? '')?.scrollIntoView({ behavior: 'instant' })
  }, [])

  const theme = view.light ? 'light' : 'dark'
  const loads = arrival === 'load' && !view.reducedMotion
  const fades = typeof arrival === 'object'

  const homeLink = { href: urlOf({ page: 'home', term: view.term }), onOpen: goHome }
  const titleBar = (title: string) => (
    <TitleBar title={title} onBack={back} beside={page === 'term' ? 'home' : page === 'project' ? 'date' : undefined} />
  )

  return (
    <div className="overflow-x-clip" data-rm={view.reducedMotion ? '1' : '0'}>
      <Corner theme={theme} toggle={() => tell({ type: 'theme' })} home={homeLink} hasHome={page === 'term'} enters={loads && page === 'home'} />
      <main className={`mx-auto max-w-[calc(820px+2*var(--spacing-side))] px-[max(var(--spacing-side),env(safe-area-inset-left),env(safe-area-inset-right))] pt-page text-sm leading-[calc(22/14)] tracking-[-0.005em] ${page === 'home' ? 'pb-section' : 'pb-end'}`}>
        <div
          key={page === 'term' ? `term ${view.term}` : page}
          data-page={page}
          className={`${
            fades
              ? 'transition-opacity delay-(--delay) duration-450 ease-[ease] starting:opacity-(--opacity) still:transition-none'
              : loads && page === 'home'
                ? 'enter'
                : ''
          }`}
          style={fades ? ({ '--opacity': arrival.opacity, '--delay': `${arrival.delay}ms` } as CSSProperties) : undefined}
        >
          {page === 'home' ? (
            <>
              <SectionLines ids={HOME_SECTIONS} />
              <Intro profiles={CONTENT.profiles} />
              <Work projects={CONTENT.projects} pathOf={() => urlOf({ page: 'project', term: view.term })} onOpen={() => open({ page: 'project', term: view.term })} />
              <Notes count={terms.length} href={urlOf({ page: 'glossary', term: view.term })} onOpen={() => open({ page: 'glossary', term: view.term })} />
              <Activity weeks={ACTIVITY} fills={loads && !still} theme={theme} />
              <Contact email={CONTENT.email} />
            </>
          ) : page === 'project' ? (
            <ProjectPage project={PROJECT} title={titleBar(PROJECT.name)} rises={rises} />
          ) : page === 'term' && term ? (
            <Article key={term.slug} term={term} title={titleBar(term.name)} rises={rises} />
          ) : (
            <div className="relative">
              <div data-title className="contents">
                {titleBar('Glossary')}
              </div>
              <Wall
                terms={terms}
                rises={rises}
                hrefOf={({ slug }) => urlOf({ page: 'term', term: slug })}
                onOpen={({ slug }) => open({ page: 'term', term: slug })}
              />
            </div>
          )}
          {page !== 'home' && <ToTop still={still} />}
        </div>
      </main>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(<Screen />)
