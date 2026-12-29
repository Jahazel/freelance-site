import { useEffect, useRef, useState } from 'react'

/**
 * One line for each section of the page, and the one being read is long and bright. The reading line moves from the top of
 * the screen to the bottom as the page scrolls, so the first and last sections always get their turn, on a short page too.
 * Decoration only: nothing in it can be clicked.
 */
export function SectionLines({ ids }: { ids: string[] }) {
  const rail = useRef<HTMLDivElement>(null)
  const [reading, setReading] = useState(0)
  const [scrolls, setScrolls] = useState(false)
  const key = ids.join()

  useEffect(() => {
    const read = () => {
      const longest = document.documentElement.scrollHeight - innerHeight
      const line = innerHeight * Math.min(1, Math.max(0, scrollY / Math.max(1, longest)))
      const passed = key.split(',').filter((id) => document.getElementById(id)!.getBoundingClientRect().top <= line + 1)
      setReading(Math.max(0, passed.length - 1))
      setScrolls(longest > 0)
    }
    read()
    // The page restores its scroll right after this. The lines must already be in place, not glide there.
    const ready = window.setTimeout(() => rail.current?.setAttribute('data-ready', ''), 200)
    const resized = new ResizeObserver(read)
    resized.observe(document.body)
    window.addEventListener('scroll', read, { passive: true })
    window.addEventListener('resize', read)
    return () => {
      window.clearTimeout(ready)
      resized.disconnect()
      window.removeEventListener('scroll', read)
      window.removeEventListener('resize', read)
    }
  }, [key])

  return (
    <div
      ref={rail}
      aria-hidden
      data-lines
      hidden={!scrolls}
      className="group/rail pointer-events-none fixed top-1/2 right-side grid -translate-y-1/2 gap-y-[9px] max-lg:hidden [&[hidden]]:hidden"
    >
      {ids.map((id, i) => (
        <span
          key={id}
          className={`h-px w-8 origin-right rounded-[1px] bg-ink group-data-ready/rail:[transition:scale_420ms_var(--ease-out),opacity_360ms_var(--ease-out)] still:transition-none! ${i === reading ? '' : 'scale-x-[0.4] opacity-25'}`}
        />
      ))}
    </div>
  )
}
