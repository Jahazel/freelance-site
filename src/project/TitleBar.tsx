import { useEffect, useRef } from 'react'
import { Icon } from '../Icon'
import { useScrolled } from '../useScrolled'

const ROOM_FOR_DATE = 'max-w-[calc(100%-7.5rem)]'
const ROOM_FOR_SWITCH_WITH_LARGE_TEXT = '@max-3xs:max-w-[calc(100%-4.75rem-19px)]'

type Props = { title: string; onBack: () => void }

export function TitleBar({ title, onBack }: Props) {
  const heading = useRef<HTMLHeadingElement>(null)
  const floats = useScrolled(40)

  useEffect(() => heading.current?.focus({ preventScroll: true }), [title])

  return (
    <div className="@container pointer-events-none sticky top-[max(27px,calc(env(safe-area-inset-top)+11px))] z-10">
      <div
        className={`pointer-events-auto relative w-fit ${ROOM_FOR_DATE} ${ROOM_FOR_SWITCH_WITH_LARGE_TEXT} transition-[translate] duration-600 ease-glide still:transition-none ${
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
            className="absolute -inset-x-4 -inset-y-[11px] cursor-pointer rounded-full focus-visible:rounded-full focus-visible:-outline-offset-2"
          />
        </div>
      </div>
    </div>
  )
}
