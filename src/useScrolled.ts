import { useEffect, useState } from 'react'

/** Starts as false: a page opens at its top, and any other start sends a scroll event. */
export function useScrolled(past = 0) {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const read = () => setScrolled(scrollY > past)
    window.addEventListener('scroll', read, { passive: true })
    return () => window.removeEventListener('scroll', read)
  }, [past])
  return scrolled
}
