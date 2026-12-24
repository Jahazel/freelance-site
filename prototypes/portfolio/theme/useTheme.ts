import { useCallback, useState } from 'react'

export type Theme = 'dark' | 'light'

const root = document.documentElement
const read = (): Theme => (root.dataset.theme === 'light' ? 'light' : 'dark')

/** The page starts dark. After that it keeps the visitor's last choice (see the script in `screen.html`). */
export function useTheme() {
  const [theme, setTheme] = useState(read)
  const toggle = useCallback(() => {
    const next = read() === 'light' ? 'dark' : 'light'
    root.dataset.theme = next
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', next === 'light' ? '#fcfcfc' : '#0e0e0e')
    try {
      localStorage.setItem('theme', next)
    } catch {
      // Private windows can block storage. The choice then lasts until the page closes.
    }
    setTheme(next)
  }, [])
  return { theme, toggle }
}
