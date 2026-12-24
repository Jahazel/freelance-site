import { useEffect, useRef, useState } from 'react'
import { BackArrow } from './BackArrow'

type Props = { title: string; onBack: () => void }

/**
 * The project name is the way back. At the top it is plain text on the left line. Once you scroll,
 * it moves to the middle and the ring around the arrow gives way to a pill around both.
 */
export function BackTitle({ title, onBack }: Props) {
  const top = useRef<HTMLDivElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const [pill, setPill] = useState(false)

  useEffect(() => heading.current?.focus({ preventScroll: true }), [title])
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setPill(!entry.isIntersecting))
    observer.observe(top.current!)
    return () => observer.disconnect()
  }, [])

  return (
    <>
      <div ref={top} className="absolute -top-16 h-10 w-px sm:-top-28" />
      <div className="@container pointer-events-none sticky top-[max(27px,calc(env(safe-area-inset-top)+11px))] z-10">
        <div
          className={`group/back pointer-events-auto relative flex w-fit max-w-[calc(100%-7.5rem)] @max-3xs:max-w-[calc(100%-1.25rem)] items-center gap-3 transition-[translate] duration-600 ease-glide still:transition-none ${
            pill ? 'translate-x-[calc(50cqi-50%)]' : ''
          }`}
        >
          <span
            className={`absolute -inset-y-[11px] -right-5 -left-4 rounded-full bg-pill shadow-[0_0_0_1px_var(--color-line),0_8px_24px_var(--color-shade)] transition-opacity ease-[ease] still:transition-none ${
              pill ? 'duration-300' : 'opacity-0 duration-450'
            }`}
          />
          <span
            aria-hidden
            className="relative shrink-0 text-quiet transition-colors duration-450 ease-[ease] group-hover/back:text-ink group-active/back:text-ink group-active/back:duration-100"
          >
            <BackArrow pill={pill} />
          </span>
          <h1 ref={heading} tabIndex={-1} data-glide="title" className="relative truncate font-semibold outline-none">
            {title}
          </h1>
          <button
            type="button"
            aria-label="Back"
            onClick={onBack}
            className="absolute -inset-y-[11px] -right-5 -left-4 cursor-pointer rounded-full focus-visible:rounded-full focus-visible:-outline-offset-2"
          />
        </div>
      </div>
    </>
  )
}
