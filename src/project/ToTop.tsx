import { useEffect, useRef } from 'react'
import { Icon } from '../Icon'
import { useScrolled } from '../useScrolled'

const SCROLL_KEYS = ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ']

function useUp() {
  const trip = useRef<AbortController>(null)
  useEffect(() => () => trip.current?.abort(), [])
  return () => {
    document.querySelector('h1')?.focus({ preventScroll: true })
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return scrollTo({ top: 0, behavior: 'instant' })
    trip.current?.abort()
    const mine = (trip.current = new AbortController())
    // Chrome finishes a smooth scroll even when the visitor scrolls during it.
    const stop = () => {
      mine.abort()
      scrollTo({ top: scrollY, behavior: 'instant' })
    }
    const listen = { passive: true, signal: mine.signal }
    window.addEventListener('wheel', stop, listen)
    window.addEventListener('touchstart', stop, listen)
    window.addEventListener('keydown', ({ key }) => SCROLL_KEYS.includes(key) && stop(), listen)
    window.addEventListener('scrollend', () => mine.abort(), listen)
    scrollTo({ top: 0, behavior: 'smooth' })
  }
}

export function ToTop() {
  const scrolled = useScrolled()
  const up = useUp()
  return (
    <button
      type="button"
      aria-label="Back to top"
      inert={!scrolled}
      onClick={up}
      className={`group/act fixed bottom-[max(1.5rem,env(safe-area-inset-bottom))] left-1/2 z-10 -translate-x-1/2 cursor-pointer rounded-full bg-pill p-[11px] text-quiet shadow-[0_0_0_1px_var(--color-line),0_8px_24px_var(--color-shade)] select-none [transition:opacity_300ms_ease,translate_300ms_ease,color_450ms_ease] hover:text-ink focus-visible:rounded-full active:text-ink active:[transition-duration:300ms,300ms,100ms] still:[transition:color_450ms_ease] still:active:[transition-duration:100ms] ${
        scrolled ? '' : 'translate-y-2 opacity-0'
      }`}
    >
      <Icon kind="up" />
    </button>
  )
}
