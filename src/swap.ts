function glide(root: Element | null | undefined) {
  const parts = root?.querySelectorAll<HTMLElement>('[data-glide]') ?? []
  for (const part of parts) part.style.viewTransitionName = `project-${part.dataset.glide}`
}

/** The browser draws the page that leaves over everything, so it gets a hole where the switch would be covered. */
function uncoverSwitch(page: HTMLElement) {
  const hole = document.querySelector('[data-above-page]')?.getBoundingClientRect()
  if (!hole?.width) return
  const { left, top } = page.getBoundingClientRect()
  const radius = hole.width / 2
  const lineAround = 1
  page.style.maskImage = `radial-gradient(circle at ${hole.left + radius - left}px ${hole.top + radius - top}px, transparent ${radius + lineAround}px, black ${radius + lineAround + 1}px)`
  // Back to top can be below the end of the page.
  page.style.maskClip = 'no-clip'
}

let latest: ViewTransition | null = null

const MOVING = ['title', 'date'].map((part) => `::view-transition-group(project-${part})`)

const FADE_OUT = 320

export type Midway = { places: Map<string, string>; opacity: number; delay: number }

const gliding = () =>
  'startViewTransition' in document && !matchMedia('(prefers-reduced-motion: reduce)').matches

export function midway(): Midway {
  const at = (pseudo?: string) => getComputedStyle(document.documentElement, pseudo)
  const shown = Number(getComputedStyle(document.querySelector('[data-page]')!).opacity)
  return {
    places: new Map(latest ? MOVING.map((pseudo) => [pseudo, at(pseudo).transform]) : []),
    // A new page starts at 1%, because Chrome does not draw the gliding title inside a page at 0%.
    opacity: latest ? Math.max(0.01, Number(at('::view-transition-old(project-page)').opacity)) : 0.01,
    delay: gliding() ? FADE_OUT * shown : 0,
  }
}

export function swap(
  change: () => void,
  projectInOldPage: () => Element | null,
  projectInNewPage: () => Element | null,
  from: Midway,
) {
  if (!gliding()) return change()
  glide(projectInOldPage())
  // Only the page that leaves gets this name. The new page stays out of it, so it takes clicks at once.
  const leaving = document.querySelector<HTMLElement>('[data-page]')
  if (leaving) {
    leaving.style.viewTransitionName = 'project-page'
    uncoverSwitch(leaving)
  }
  const mine = document.startViewTransition(() => {
    change()
    glide(projectInNewPage())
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
    if (latest !== mine) return
    latest = null
    for (const part of document.querySelectorAll<HTMLElement>('[data-glide]')) part.style.viewTransitionName = ''
  })
}
