import { useEffect, useState, type CSSProperties } from 'react'
import type { ThemeProps } from '../../src/theme/ThemeButton'
import { Icon } from './Icon'
import { OpenLink } from './OpenLink'

type Props = ThemeProps & {
  home: { href: string; onOpen: () => void }
  /** Only for a page whose Back goes somewhere else than the main page. */
  hasHome: boolean
  enters: boolean
}

const ACT =
  'group/act cursor-pointer text-quiet select-none before:absolute before:-inset-y-[11px] focus-visible:rounded-full hover:text-ink active:text-ink active:duration-100'

/**
 * Home and the light and dark switch. They stay at the top right of the screen, in line with the section lines, and never move.
 * On a small screen the page scrolls under them, so there they get the same background as the title.
 */
export function Corner({ theme, toggle, home, hasHome, enters }: Props) {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const read = () => setScrolled(scrollY > 0)
    read()
    window.addEventListener('scroll', read, { passive: true })
    return () => window.removeEventListener('scroll', read)
  }, [])
  return (
    // The icons have 5.5 px of room for their circle, so the -5.5px puts the moon itself on the edge.
    <div
      className={`fixed top-[max(27px,calc(env(safe-area-inset-top)+11px))] right-[max(var(--spacing-side),env(safe-area-inset-right))] z-20 -mr-[5.5px] text-sm leading-[calc(22/14)] ${enters ? 'enter' : ''}`}
    >
      <span
        aria-hidden
        className={`pointer-events-none absolute -inset-y-[11px] -right-[11px] rounded-full bg-pill shadow-[0_0_0_1px_var(--color-line),0_8px_24px_var(--color-shade)] transition-opacity duration-300 ease-[ease] still:transition-none lg:hidden ${
          hasHome ? '-left-[calc(22em/14+var(--spacing-tight)+11px)]' : '-left-[11px]'
        } ${scrolled ? '' : 'opacity-0'}`}
      />
      <div
        inert={!hasHome}
        className={`absolute right-full mr-tight transition-opacity duration-300 ease-[ease] still:transition-none ${hasHome ? '' : 'opacity-0'}`}
      >
        <OpenLink {...home} label="Home" className={`relative block transition-colors duration-450 ease-[ease] before:-right-0.5 before:-left-[11px] ${ACT}`}>
          <Icon kind="home" />
        </OpenLink>
      </div>
      <button
        type="button"
        onClick={toggle}
        aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        data-word
        style={{ '--word': 6 } as CSSProperties}
        className={`relative block transition-colors duration-450 ease-[ease] before:-right-[11px] ${hasHome ? 'before:-left-0.5' : 'before:-left-[11px]'} ${ACT}`}
      >
        <Icon kind={theme} />
      </button>
    </div>
  )
}
