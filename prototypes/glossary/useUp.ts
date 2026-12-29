import { useEffect, useRef } from 'react'

/** Moves the page to the top. A scroll by hand stops the trip at once. */
export function useUp(still: boolean) {
  const trip = useRef<AbortController>(null)
  useEffect(() => () => trip.current?.abort(), [])
  return () => {
    document.querySelector('h1')?.focus({ preventScroll: true })
    if (still) return scrollTo({ top: 0, behavior: 'instant' })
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
    window.addEventListener('scrollend', () => mine.abort(), listen)
    scrollTo({ top: 0, behavior: 'smooth' })
  }
}
