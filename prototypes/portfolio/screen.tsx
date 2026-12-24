import { useEffect, useState, type CSSProperties } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { Activity } from './activity/Activity'
import { ACTIVITY } from './activity/weeks'
import { CONTENT } from './content'
import { Contact } from './Contact'
import './entrance.css'
import { Intro } from './Intro'
import './screen.css'
import './theme/theme.css'
import { useTheme } from './theme/useTheme'
import { readView, type FrameMessage, type ScreenMessage } from './view'
import { ProjectPage } from './work/ProjectPage'
import { Work } from './work/Work'

/** Names the title and date of one project, so the browser glides them between the two pages. */
function glide(root: Element | null | undefined) {
  const parts = root?.querySelectorAll<HTMLElement>('[data-glide]') ?? []
  for (const part of parts) part.style.viewTransitionName = `project-${part.dataset.glide}`
}

let latest: ViewTransition | null = null

const MOVING = ['title', 'date'].map((part) => `::view-transition-group(project-${part})`)

const FADE_OUT = 320

/**
 * Where the page is right now, so a click in the middle of a change turns around from there. At rest,
 * the next page starts at 1% and waits until this one has faded out.
 */
function midway() {
  const at = (pseudo?: string) => getComputedStyle(document.documentElement, pseudo)
  const shown = Number(getComputedStyle(document.querySelector('[data-page]')!).opacity)
  return {
    places: new Map(latest ? MOVING.map((pseudo) => [pseudo, at(pseudo).transform]) : []),
    opacity: latest ? Math.max(0.01, Number(at('::view-transition-old(project-page)').opacity)) : 0.01,
    delay: FADE_OUT * shown,
  }
}

/** Swaps the two pages. `before` and `after` find the project in the old page and in the new one. */
function swap(
  change: () => void,
  still: boolean,
  before: () => Element | null,
  after: () => Element | null,
  from: ReturnType<typeof midway>,
) {
  if (still || !document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return change()
  glide(before())
  // Only the page that leaves gets this name. The new page stays out of it, so it takes clicks at once.
  const leaving = document.querySelector<HTMLElement>('[data-page]')
  if (leaving) leaving.style.viewTransitionName = 'project-page'
  const mine = document.startViewTransition(() => {
    change()
    glide(after())
  })
  latest = mine
  mine.ready.then(
    () => {
      for (const { effect } of document.getAnimations()) {
        if (!(effect instanceof KeyframeEffect) || !effect.pseudoElement) continue
        const transform = from.places.get(effect.pseudoElement)
        if (!transform || transform === 'none') continue
        const [first, ...rest] = effect.getKeyframes()
        effect.setKeyframes([{ ...first, transform }, ...rest] as Keyframe[])
      }
    },
    // A newer change took over before this one could start.
    () => {},
  )
  mine.finished.finally(() => {
    // A newer change still needs its names.
    if (latest !== mine) return
    latest = null
    for (const part of document.querySelectorAll<HTMLElement>('[data-glide]')) part.style.viewTransitionName = ''
  })
}

function Screen() {
  const [view, setView] = useState(readView)
  // Preview only: a new run loads the home page again, so its entrance plays again.
  const [run, setRun] = useState(0)
  // The page that is open, and where the list was when it opened.
  const [page, setPage] = useState<{ name: string; from: number } | null>(null)
  // The first page a visitor sees does not fade in. Later ones wait until the old page has gone and the
  // title is almost in place.
  // They start at 1%, because Chrome does not draw the gliding title inside a page at 0%.
  // A page that comes back in the middle of a change continues from the opacity it still had.
  const [moved, setMoved] = useState<ReturnType<typeof midway> | null>(null)

  useEffect(() => {
    const onMessage = (event: MessageEvent<FrameMessage>) => {
      if (event.origin !== location.origin) return
      if (event.data?.type === 'view') setView(event.data.view)
      if (event.data?.type === 'replay') {
        setPage(null)
        setMoved(null)
        setRun((old) => old + 1)
        scrollTo({ top: 0, behavior: 'instant' })
      }
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || window.parent === window) return
      const message: ScreenMessage = { type: 'key', key: event.key }
      window.parent.postMessage(message, location.origin)
    }
    window.addEventListener('message', onMessage)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('message', onMessage)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  const { theme, toggle } = useTheme()
  const { email, profiles, projects } = CONTENT[view.data]
  const still = view.reducedMotion || matchMedia('(prefers-reduced-motion: reduce)').matches
  const project = projects.find(({ name }) => name === page?.name)

  const inList = (name: string) => document.querySelector(`[data-project="${CSS.escape(name)}"]`)
  const inPage = () => document.querySelector('article')
  const openPage = (name: string) => {
    const top = scrollY
    const from = midway()
    const change = () => {
      flushSync(() => {
        setPage({ name, from: top })
        setMoved(from)
      })
      scrollTo({ top: 0, behavior: 'instant' })
    }
    swap(change, view.reducedMotion, () => inList(name), inPage, from)
  }
  const closePage = () => {
    if (!page) return
    const from = midway()
    const change = () => {
      flushSync(() => {
        setPage(null)
        setMoved(from)
      })
      scrollTo({ top: page.from, behavior: 'instant' })
      inList(page.name)?.querySelector('a')?.focus({ preventScroll: true })
    }
    swap(change, view.reducedMotion, inPage, () => inList(page.name), from)
  }

  return (
    <div className="overflow-x-clip" data-rm={view.reducedMotion ? '1' : '0'}>
      <main className="mx-auto max-w-[868px] px-[max(1.5rem,env(safe-area-inset-left),env(safe-area-inset-right))] pt-16 pb-24 text-sm leading-[calc(22/14)] tracking-[-0.005em] sm:pt-28">
        <div
          key={project?.name ?? `home-${run}`}
          data-page
          className={
            moved
              ? 'transition-opacity delay-(--delay) duration-450 ease-[ease] starting:opacity-(--opacity) still:transition-none'
              : 'enter'
          }
          style={moved ? ({ '--opacity': moved.opacity, '--delay': `${moved.delay}ms` } as CSSProperties) : undefined}
        >
          {project ? (
            <ProjectPage project={project} onBack={closePage} />
          ) : (
            <>
              <Intro profiles={profiles} theme={theme} toggle={toggle} />
              <Work projects={projects} onOpen={openPage} />
              <Activity key={`activity-${view.data}`} weeks={ACTIVITY[view.data]} fills={!moved && !still} theme={theme} />
              <Contact email={email} />
            </>
          )}
        </div>
      </main>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(<Screen />)
