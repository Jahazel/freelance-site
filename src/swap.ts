/** The browser draws the page that leaves over everything, so it gets a hole where Home and the switch would be covered. */
function uncoverCorner(page: HTMLElement) {
  const hole = document.querySelector('[data-above-page]')?.getBoundingClientRect()
  if (!hole?.width) return
  const { left, top } = page.getBoundingClientRect()
  const lineAround = 1
  const radius = hole.height / 2 + lineAround
  const straight = hole.width - hole.height
  const end = (sign: 1 | -1) => `a${radius} ${radius} 0 0 1 0 ${sign * 2 * radius}h${-sign * straight}`
  const screen = `M${-left} ${-top}h${innerWidth}v${innerHeight}h${-innerWidth}Z`
  page.style.clipPath = `path(evenodd, "${screen}M${hole.left - left + hole.height / 2} ${hole.top - top - lineAround}h${straight}${end(1)}${end(-1)}Z")`
}

/** The browser keeps the page's opacity in its picture of the page. */
let latest: { transition: ViewTransition; leaving: string; opacityWhenLeft: number } | null = null

export const FADE_IN = 450
export const FADE_OUT = 320
const groupOf = (part: string) => `::view-transition-group(project-${part})`

const pageOpacity = () => Number(getComputedStyle(document.querySelector('[data-page]')!).opacity)

export type Midway = { places: Map<string, string>; opacity: number; delay: number }

const gliding = () =>
  'startViewTransition' in document && !matchMedia('(prefers-reduced-motion: reduce)').matches

/** Where the running page change has come to. Only a change back to the page it left continues from there. */
export function midway(next: string): Midway {
  const at = (pseudo?: string) => getComputedStyle(document.documentElement, pseudo)
  const left = latest?.leaving === next ? latest : null
  return {
    places: new Map(left ? ['title', 'date'].map(groupOf).map((group) => [group, at(group).transform]) : []),
    // A new page starts at 1%, because Chrome does not draw the gliding title inside a page at 0%.
    opacity: left ? Math.max(0.01, left.opacityWhenLeft * Number(at('::view-transition-old(project-page)').opacity)) : 0.01,
    delay: gliding() ? FADE_OUT * pageOpacity() : 0,
  }
}

const allParts = () => document.querySelectorAll<HTMLElement>('[data-glide]')
const name = (parts: HTMLElement[]) => {
  for (const part of parts) part.style.viewTransitionName = `project-${part.dataset.glide}`
}
const clearNames = () => {
  for (const part of allParts()) part.style.viewTransitionName = ''
}

/** A name that is still gliding, and does not glide on, fades out with its page from where it is. */
function holdParts() {
  const held = [...allParts()].flatMap((part) => {
    if (!part.style.viewTransitionName) return []
    const { transform } = getComputedStyle(document.documentElement, groupOf(part.dataset.glide!))
    if (!transform || transform === 'none') return []
    const { e, f } = new DOMMatrix(transform)
    const { left, top } = part.getBoundingClientRect()
    return [{ part, translate: `${e - left}px ${f - top}px` }]
  })
  for (const { part, translate } of held) part.style.translate = translate
}

type Change = { leaving: string; from: Midway; oldParts: () => HTMLElement[]; newParts: () => HTMLElement[] }

export function swap(change: () => void, { leaving, from, oldParts, newParts }: Change) {
  if (!gliding()) return change()
  if (latest && !from.places.size) holdParts()
  clearNames()
  name(oldParts())
  // Only the page that leaves gets this name. The new page stays out of it, so it takes clicks at once.
  const page = document.querySelector<HTMLElement>('[data-page]')
  if (page) {
    page.style.viewTransitionName = 'project-page'
    uncoverCorner(page)
  }
  const opacityWhenLeft = pageOpacity()
  const mine = document.startViewTransition(() => {
    change()
    name(newParts())
  })
  latest = { transition: mine, leaving, opacityWhenLeft }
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
    if (latest?.transition !== mine) return
    latest = null
    clearNames()
  })
}
