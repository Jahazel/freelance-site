import { useCallback, useState } from 'react'

export type Theme = 'dark' | 'light'

const root = document.documentElement
const read = (): Theme => (root.dataset.theme === 'light' ? 'light' : 'dark')

export type ThemeProps = { theme: Theme; toggle: () => void }

export function useTheme(): ThemeProps {
  const [theme, setTheme] = useState(read)
  const toggle = useCallback(() => {
    const next = read() === 'light' ? 'dark' : 'light'
    root.dataset.theme = next
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', next === 'light' ? '#fcfcfc' : '#0e0e0e')
    try {
      localStorage.setItem('theme', next)
    } catch {}
    setTheme(next)
  }, [])
  return { theme, toggle }
}
