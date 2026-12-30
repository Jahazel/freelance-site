import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { pageAt, childToward, type Page, type Site } from './pages'
import { midway, swap, type Midway } from './swap'

type Entry = {
  index: number
  openedFromParent?: true
  homeIndex?: number
  /** Where each entry was left, by index. The current entry keeps all of them, so they survive a reload. */
  scrolls?: Map<number, number>
}
const entry = (): Entry => ({ index: 0, ...(history.state as Partial<Entry> | null) })

const drawnPage = () => document.querySelector<HTMLElement>('[data-page]')?.dataset.page
const openerOf = ({ path }: Page) => document.querySelector(`[data-opens="${CSS.escape(path)}"]`)

/** The parts of `shown` that glide when the visitor moves between a page and `child`, one level below it. */
function glidingParts(shown: Page, child: Page | undefined) {
  if (!child) return []
  if (shown !== child) return [...(openerOf(child)?.querySelectorAll<HTMLElement>('[data-glide]') ?? [])]
  return [...document.querySelectorAll<HTMLElement>('[data-glide]')].filter((part) => !part.closest('[data-opens]'))
}

type Arrival = { from: Midway; rises: boolean }

export function useNavigation(site: Site) {
  const [page, setPage] = useState(() => pageAt(site, location.pathname))
  const [arrival, setArrival] = useState<Arrival | null>(null)
  const shown = useRef(page)
  const index = useRef(entry().index)
  const scrolls = useRef(entry().scrolls ?? new Map<number, number>())

  const show = (next: Page, top: number) => {
    const leaving = shown.current
    if (drawnPage() === leaving.path) scrolls.current.set(index.current, scrollY)
    const here = entry()
    index.current = here.index
    history.replaceState({ ...here, scrolls: scrolls.current } satisfies Entry, '')
    if (next === leaving) return
    shown.current = next
    const from = midway(next.path)
    const change = () => {
      flushSync(() => {
        setPage(next)
        setArrival({ from, rises: next.parent === leaving })
      })
      scrollTo({ top, behavior: 'instant' })
      const used = childToward(next, leaving)
      const link = used && openerOf(used)
      if (!link) return
      const { top: start, bottom: end } = link.getBoundingClientRect()
      if (next !== site.home && (end <= 0 || start >= innerHeight)) link.scrollIntoView({ block: 'center', behavior: 'instant' })
      link.querySelector('a')?.focus({ preventScroll: true })
    }
    const child = next.parent === leaving ? next : leaving.parent === next ? leaving : undefined
    swap(change, { leaving: leaving.path, from, oldParts: () => glidingParts(leaving, child), newParts: () => glidingParts(next, child) })
  }

  const push = (next: Page, state: Omit<Entry, 'index' | 'scrolls'>) => {
    history.pushState({ ...state, index: entry().index + 1 } satisfies Entry, '', next.path)
    show(next, 0)
  }

  const open = (next: Page) => {
    // During a page change, the links of the page that leaves can still be clicked.
    if (next.parent !== shown.current) return
    const here = entry()
    push(next, { openedFromParent: true, homeIndex: next.parent === site.home ? here.index : here.homeIndex })
  }
  const back = () => {
    const { parent } = shown.current
    if (!parent) return
    if (entry().openedFromParent) history.back()
    else push(parent, {})
  }
  const goHome = () => {
    if (shown.current === site.home) return
    const { index: here, homeIndex } = entry()
    if (homeIndex === undefined) push(site.home, {})
    else history.go(homeIndex - here)
  }

  const onPopState = useEffectEvent(() => {
    show(pageAt(site, location.pathname), scrolls.current.get(entry().index) ?? 0)
  })
  useEffect(() => {
    history.scrollRestoration = 'manual'
    if (shown.current === site.glossary) history.replaceState(history.state, '', site.glossary.path)
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [site])

  useEffect(() => {
    document.title = page.head.title
    document.querySelector('meta[name="description"]')?.setAttribute('content', page.head.description)
  }, [page])

  return { page, arrival, open, back, goHome }
}
