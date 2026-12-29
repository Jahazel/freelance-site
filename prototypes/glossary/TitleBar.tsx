import { useEffect, useRef, useState } from 'react'
import { Icon } from './Icon'

type Props = {
  title: string
  onBack: () => void
  /** What a long name must leave room for: the date in its own row, or Home in the corner of a small screen. */
  beside?: 'date' | 'home'
}

const ROOM = {
  date: 'max-w-[calc(100%-3.5rem)] max-lg:max-w-[calc(100%-6rem)] @max-3xs:max-w-full',
  home: 'max-w-full max-lg:max-w-[calc(100%-9rem)]',
  none: 'max-w-full max-lg:max-w-[calc(100%-6rem)]',
}

/** The title of every page inside the site: only Back and the name. On scroll it moves to the middle. */
export function TitleBar({ title, onBack, beside }: Props) {
  const sentinel = useRef<HTMLDivElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const [floats, setFloats] = useState(false)

  useEffect(() => heading.current?.focus({ preventScroll: true }), [title])
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setFloats(!entry.isIntersecting))
    observer.observe(sentinel.current!)
    return () => observer.disconnect()
  }, [])

  return (
    <>
      <div ref={sentinel} className="absolute -top-page h-10 w-px" />
      <div className="@container pointer-events-none sticky top-[max(27px,calc(env(safe-area-inset-top)+11px))] z-10">
        <div
          className={`relative w-fit transition-[translate] duration-600 ease-glide still:transition-none ${ROOM[beside ?? 'none']} ${
            floats ? 'pointer-events-auto translate-x-[calc(50cqi-50%)]' : '*:pointer-events-auto'
          }`}
        >
          <span
            className={`pointer-events-none! absolute -inset-x-4 -inset-y-[11px] rounded-full bg-pill shadow-[0_0_0_1px_var(--color-line),0_8px_24px_var(--color-shade)] transition-opacity ease-[ease] still:transition-none ${
              floats ? 'duration-300' : 'opacity-0 duration-450'
            }`}
          />
          {/* The name belongs to Back, so both light the arrow. The icon has 6 px of room for its circle. The -6px puts the arrow
              itself on the edge of the page. */}
          <div className="group/act relative -ml-[6px] flex min-w-0 items-center gap-2">
            <span className="text-quiet transition-colors duration-450 ease-[ease] group-hover/act:text-ink group-active/act:text-ink group-active/act:duration-100">
              <Icon kind="back" />
            </span>
            <h1 ref={heading} tabIndex={-1} data-glide="title" className="relative truncate font-semibold outline-none">
              {title}
            </h1>
            <button
              type="button"
              aria-label="Back"
              onClick={onBack}
              className="absolute -inset-y-[11px] -right-4 -left-4 cursor-pointer rounded-full focus-visible:rounded-full focus-visible:-outline-offset-2"
            />
          </div>
        </div>
      </div>
    </>
  )
}
