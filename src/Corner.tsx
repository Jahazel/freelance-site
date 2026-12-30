import type { CSSProperties } from 'react'
import { Icon } from './Icon'
import type { ThemeProps } from './theme/useTheme'
import { useScrolled } from './useScrolled'

type Props = ThemeProps & { enters: boolean }

export function Corner({ theme, toggle, enters }: Props) {
  const scrolled = useScrolled()
  return (
    <div
      className={`fixed top-[max(27px,calc(env(safe-area-inset-top)+11px))] right-[max(var(--spacing-side),env(safe-area-inset-right))] z-20 -mr-[5.5px] text-sm leading-[calc(22/14)] ${enters ? 'enter' : ''}`}
    >
      <span
        aria-hidden="true"
        data-above-page
        className={`pointer-events-none absolute -inset-[11px] rounded-full bg-pill shadow-[0_0_0_1px_var(--color-line),0_8px_24px_var(--color-shade)] transition-opacity duration-300 ease-[ease] still:transition-none lg:hidden ${
          scrolled ? '' : 'opacity-0'
        }`}
      />
      <button
        type="button"
        onClick={toggle}
        aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        data-word
        style={{ '--word': 6 } as CSSProperties}
        className="group/act relative block cursor-pointer text-quiet transition-colors duration-450 ease-[ease] select-none before:absolute before:-inset-[11px] hover:text-ink focus-visible:rounded-full active:text-ink active:duration-100"
      >
        <Icon kind={theme} />
      </button>
    </div>
  )
}
