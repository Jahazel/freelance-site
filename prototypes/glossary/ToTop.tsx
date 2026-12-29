import { useEffect, useState } from 'react'
import { Icon } from './Icon'
import { useUp } from './useUp'

/** Back to top, at the bottom of the screen. It shows as soon as the page scrolls. */
export function ToTop({ still }: { still: boolean }) {
  const [scrolled, setScrolled] = useState(false)
  const up = useUp(still)
  useEffect(() => {
    const read = () => setScrolled(scrollY > 0)
    read()
    window.addEventListener('scroll', read, { passive: true })
    return () => window.removeEventListener('scroll', read)
  }, [])

  return (
    <button
      type="button"
      aria-label="Back to top"
      inert={!scrolled}
      onClick={up}
      className={`group/act fixed bottom-[max(1.5rem,env(safe-area-inset-bottom))] left-1/2 z-10 -translate-x-1/2 cursor-pointer rounded-full bg-pill p-[11px] text-quiet shadow-[0_0_0_1px_var(--color-line),0_8px_24px_var(--color-shade)] select-none [transition:opacity_300ms_ease,translate_300ms_ease,color_450ms_ease] hover:text-ink focus-visible:rounded-full active:text-ink still:transition-none ${
        scrolled ? '' : 'translate-y-2 opacity-0'
      }`}
    >
      <Icon kind="up" />
    </button>
  )
}
