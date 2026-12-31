import { useLayoutEffect, useRef, type CSSProperties } from 'react'
import { Icon } from './Icon'
import { OpenLink } from './OpenLink'
import { FADE_IN, FADE_OUT } from './swap'
import type { ThemeProps } from './theme/useTheme'
import { useScrolled } from './useScrolled'

type Props = ThemeProps & { home: { href: string; onOpen: () => void }; hasHome: boolean; enters: boolean; delay: number }

const BUTTON =
  'group/act relative block cursor-pointer text-quiet transition-[color] duration-450 ease-[ease] select-none before:absolute before:-inset-y-[11px] hover:text-ink focus-visible:rounded-full active:text-ink active:duration-100'

export function Corner({ theme, toggle, home, hasHome, enters, delay }: Props) {
  const scrolled = useScrolled()
  const background = useRef<HTMLSpanElement>(null)
  const house = useRef<HTMLDivElement>(null)
  const duration = hasHome ? FADE_IN : FADE_OUT

  // The browser shortens a transition that turns around, but the page always takes its full time.
  useLayoutEffect(() => {
    const fullTime = (part: HTMLElement | null, property: string) => {
      for (const animation of part!.getAnimations())
        if ((animation as CSSTransition).transitionProperty === property) animation.effect!.updateTiming({ duration })
    }
    fullTime(house.current, 'opacity')
    fullTime(background.current, 'left')
  }, [duration])

  return (
    <div
      style={{ '--delay': `${delay}ms`, '--duration': `${duration}ms` } as CSSProperties}
      className={`fixed top-[max(27px,calc(env(safe-area-inset-top)+11px))] right-[max(var(--spacing-side),env(safe-area-inset-right))] z-20 -mr-[5.5px] text-sm leading-[calc(22/14)] ${enters ? 'enter' : ''}`}
    >
      <span
        ref={background}
        aria-hidden="true"
        data-above-page
        className={`pointer-events-none absolute -inset-y-[11px] -right-[11px] rounded-full bg-pill shadow-[0_0_0_1px_var(--color-line),0_8px_24px_var(--color-shade)] still:transition-none lg:hidden ${
          hasHome
            ? '-left-[calc(22em/14+var(--spacing-tight)+11px)] [transition:opacity_300ms_ease,left_var(--duration)_var(--ease-glide)_var(--delay)]'
            : '-left-[11px] [transition:opacity_300ms_ease,left_var(--duration)_var(--ease-glide)]'
        } ${scrolled ? '' : 'opacity-0'}`}
      />
      {/* Home hangs outside this box, and during a page change Chrome draws it there only as its own layer. */}
      <div
        ref={house}
        className={`absolute right-full mr-tight will-change-transform still:transition-none ${
          hasHome
            ? '[transition:opacity_var(--duration)_ease_var(--delay)]'
            : 'invisible opacity-0 [transition:opacity_var(--duration)_ease,visibility_0s_var(--duration)]'
        }`}
      >
        <OpenLink {...home} label="Home" className={`${BUTTON} before:-right-0.5 before:-left-[11px]`}>
          <Icon kind="home" />
        </OpenLink>
      </div>
      <button
        type="button"
        onClick={toggle}
        aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        data-word
        style={{ '--word': 6 } as CSSProperties}
        className={`${BUTTON} before:-right-[11px] ${hasHome ? 'before:-left-0.5' : 'before:-left-[11px]'}`}
      >
        <Icon kind={theme} />
      </button>
    </div>
  )
}
