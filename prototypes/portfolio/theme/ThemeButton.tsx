import type { CSSProperties } from 'react'
import { ThemeIcon } from './ThemeIcon'
import type { Theme } from './useTheme'

export type ThemeProps = { theme: Theme; toggle: () => void }
type Props = ThemeProps & { at: number; className?: string }

/** The icon is grey until you point at it, and its tap area is larger than it looks. */
export function ThemeButton({ theme, toggle, at, className = '' }: Props) {
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
      data-word
      style={{ '--word': at } as CSSProperties}
      className={`grid h-[calc(22em/14)] cursor-pointer place-items-center text-quiet transition-colors duration-450 ease-[ease] select-none before:absolute before:-inset-3.5 hover:text-ink active:text-ink active:duration-100 ${className}`}
    >
      <ThemeIcon theme={theme} />
    </button>
  )
}
