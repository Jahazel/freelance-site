import { useEffect, useRef, useState } from 'react'

const SCROLL_RESTORED_MS = 200

/** Unlike a bounding box, this leaves out the rise of the pictures when a project opens. */
function topOf(id: string) {
  let top = 0
  for (let part = document.getElementById(id); part; part = part.offsetParent as HTMLElement | null) top += part.offsetTop
  return top
}

export function SectionLines({ ids }: { ids: string[] }) {
  const rail = useRef<HTMLDivElement>(null)
  const [reading, setReading] = useState(0)
  const [scrolls, setScrolls] = useState(false)
  const key = ids.join()

  useEffect(() => {
    const read = () => {
      const longest = document.documentElement.offsetHeight - innerHeight
      const readingLine = scrollY + innerHeight * Math.min(1, Math.max(0, scrollY / Math.max(1, longest)))
      const passed = key.split(',').filter((id) => topOf(id) <= readingLine + 1)
      setReading(Math.max(0, passed.length - 1))
      setScrolls(longest > 0)
    }
    read()
    const ready = window.setTimeout(() => rail.current?.setAttribute('data-ready', ''), SCROLL_RESTORED_MS)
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
      aria-hidden="true"
      data-lines
      className={`group/rail pointer-events-none fixed top-1/2 right-[max(var(--spacing-side),env(safe-area-inset-right))] -translate-y-1/2 gap-y-[9px] ${scrolls ? 'grid max-lg:hidden' : 'hidden'}`}
    >
      {ids.map((id, index) => (
        <span
          key={id}
          className={`h-px w-section-lines origin-right rounded-[1px] bg-ink group-data-ready/rail:[transition:scale_420ms_var(--ease-out),opacity_360ms_var(--ease-out)] still:transition-none! ${index === reading ? '' : 'scale-x-[0.4] opacity-25'}`}
        />
      ))}
    </div>
  )
}
