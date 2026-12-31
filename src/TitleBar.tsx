import { useEffect, useRef } from 'react'
import { Icon } from './Icon'
import { useScrolled } from './useScrolled'

const ROOM_FOR_DATE = 'max-w-[calc(100%-7.5rem)]'
const ROOM_FOR_CORNER = 'max-lg:max-w-[calc(100%-9rem)]'
/** With large text on a phone, Home and the switch leave no room beside them, so the pill floats below them. */
const BELOW_CORNER = '@max-3xs:top-[calc(max(27px,env(safe-area-inset-top)+11px)+1.375rem+30px)]'

type Props = { title: string; onBack: () => void; hasDate?: boolean }

/** It needs a `@container` parent. */
export function TitleBar({ title, onBack, hasDate = false }: Props) {
  const heading = useRef<HTMLHeadingElement>(null)
  const floats = useScrolled(40)

  useEffect(() => heading.current?.focus({ preventScroll: true }), [title])

  return (
    <div
      className={`@container pointer-events-none sticky top-[max(27px,calc(env(safe-area-inset-top)+11px))] z-10 ${BELOW_CORNER}`}
    >
      <div
        className={`pointer-events-auto relative w-fit ${hasDate ? ROOM_FOR_DATE : ROOM_FOR_CORNER} @max-3xs:max-w-full transition-[translate] duration-600 ease-glide still:transition-none ${
          floats ? 'translate-x-[calc(50cqi-50%)]' : ''
        }`}
      >
        <span
          className={`absolute -inset-x-4 -inset-y-[11px] rounded-full bg-pill shadow-[0_0_0_1px_var(--color-line),0_8px_24px_var(--color-shade)] transition-opacity ease-[ease] still:transition-none ${
            floats ? 'duration-300' : 'opacity-0 duration-450'
          }`}
        />
        <div className="group/act relative -ml-[6px] flex items-center gap-2">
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
            className="absolute -inset-x-4 -inset-y-[11px] cursor-pointer rounded-full focus-visible:rounded-full focus-visible:-outline-offset-1"
          />
        </div>
      </div>
    </div>
  )
}
