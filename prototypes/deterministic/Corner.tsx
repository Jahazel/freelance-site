import type { CSSProperties } from 'react'
import { Icon } from '../../src/Icon'
import { OpenLink } from '../../src/OpenLink'
import type { ThemeProps } from '../../src/theme/useTheme'
import { useScrolled } from '../../src/useScrolled'

type Props = ThemeProps & { home: { href: string; onOpen: () => void }; hasHome: boolean; enters: boolean; delay: number }

const BUTTON =
  'group/act relative block cursor-pointer text-quiet transition-colors duration-450 ease-[ease] select-none before:absolute before:-inset-y-[11px] hover:text-ink focus-visible:rounded-full active:text-ink active:duration-100'

/** Home fades in with the new page and leaves with the old one, so it uses the same times as the page. */
export function Corner({ theme, toggle, home, hasHome, enters, delay }: Props) {
  const scrolled = useScrolled()
  return (
    <div
      style={{ '--delay': `${delay}ms` } as CSSProperties}
      className={`fixed top-[max(27px,calc(env(safe-area-inset-top)+11px))] right-[max(var(--spacing-side),env(safe-area-inset-right))] z-20 -mr-[5.5px] text-sm leading-[calc(22/14)] ${enters ? 'enter' : ''}`}
    >
      <span
        aria-hidden="true"
        data-above-page
        className={`pointer-events-none absolute -inset-y-[11px] -right-[11px] rounded-full bg-pill shadow-[0_0_0_1px_var(--color-line),0_8px_24px_var(--color-shade)] still:transition-none lg:hidden ${
          hasHome
            ? '-left-[calc(22em/14+var(--spacing-tight)+11px)] [transition:opacity_300ms_ease,left_450ms_var(--ease-glide)_var(--delay)]'
            : '-left-[11px] [transition:opacity_300ms_ease,left_320ms_var(--ease-glide)]'
        } ${scrolled ? '' : 'opacity-0'}`}
      />
      <div
        className={`absolute right-full mr-tight still:transition-none ${
          hasHome
            ? '[transition:opacity_450ms_ease_var(--delay)]'
            : 'invisible opacity-0 [transition:opacity_320ms_ease,visibility_0s_320ms]'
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
