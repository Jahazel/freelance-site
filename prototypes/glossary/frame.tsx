import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { DATA } from './cases'
import './frame.css'
import { PAGES, readView, viewParams, type FrameMessage, type ScreenMessage, type View } from './view'

const SIZES = {
  desktop: { width: 1440, height: 900 },
  tablet: { width: 768, height: 1024 },
  mobile: { width: 390, height: 844 },
} as const
type Size = keyof typeof SIZES

function readSize(): Size {
  const size = new URLSearchParams(location.search).get('size')
  return size === 'tablet' || size === 'mobile' ? size : 'desktop'
}

function Choice<T extends string>({ label, options, value, onPick }: { label: string; options: Record<T, string>; value: T; onPick: (next: T) => void }) {
  return (
    <div className="frame-group" role="group" aria-label={label}>
      {(Object.keys(options) as T[]).map((key) => (
        <button key={key} type="button" aria-pressed={value === key} onClick={() => onPick(key)}>
          {options[key]}
        </button>
      ))}
    </div>
  )
}

/** The testing options. The panel lies over the page, because the browser cancels a page change when the screen resizes. */
function More({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDetailsElement>(null)
  useEffect(() => {
    const close = () => box.current?.removeAttribute('open')
    const onPress = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) close()
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }
    // A click inside the page takes the focus away from this window.
    window.addEventListener('blur', close)
    window.addEventListener('pointerdown', onPress)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('blur', close)
      window.removeEventListener('pointerdown', onPress)
      window.removeEventListener('keydown', onKey)
    }
  }, [])
  return (
    <details ref={box} className="frame-more">
      <summary>Test</summary>
      <div className="frame-panel">{children}</div>
    </details>
  )
}

function Frame() {
  const [size, setSize] = useState(readSize)
  const [view, setView] = useState(readView)
  const [initialSrc] = useState(() => `./screen.html?${new URLSearchParams({ ...viewParams(view), at: new URLSearchParams(location.search).get('at') ?? '' })}`)
  const screen = useRef<HTMLIFrameElement>(null)
  const send = (message: FrameMessage) => screen.current?.contentWindow?.postMessage(message, location.origin)

  useEffect(() => {
    history.replaceState(null, '', `?${new URLSearchParams({ size, ...viewParams(view) })}`)
    send({ type: 'view', view })
  }, [size, view])

  useEffect(() => {
    const onMessage = (event: MessageEvent<ScreenMessage>) => {
      if (event.origin !== location.origin) return
      if (event.data?.type === 'page') {
        const { page, term } = event.data
        setView((old) => ({ ...old, page, term }))
      }
      if (event.data?.type === 'theme') setView((old) => ({ ...old, light: !old.light }))
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])

  const set = (change: Partial<View>) => setView((old) => ({ ...old, ...change }))

  return (
    <div className="frame">
      <div className="frame-toolbar">
        <Choice label="Screen size" options={{ desktop: 'Desktop', tablet: 'Tablet', mobile: 'Mobile' }} value={size} onPick={setSize} />
        <div className="frame-group">
          <Choice label="Color mode" options={{ dark: 'Dark', light: 'Light' }} value={view.light ? 'light' : 'dark'} onPick={(mode) => set({ light: mode === 'light' })} />
          <More>
            <span>Page</span>
            <Choice label="Page" options={PAGES} value={view.page} onPick={(page) => send({ type: 'open', page })} />
            <span>Words</span>
            <Choice label="Content" options={DATA} value={view.data} onPick={(data) => set({ data })} />
            <span>Motion</span>
            <Choice label="Motion" options={{ full: 'Full motion', reduced: 'Reduced motion' }} value={view.reducedMotion ? 'reduced' : 'full'} onPick={(motion) => set({ reducedMotion: motion === 'reduced' })} />
          </More>
        </div>
      </div>
      <div className="frame-stage">
        <iframe
          ref={screen}
          className="frame-screen"
          title="Glossary screen"
          src={initialSrc}
          style={{ background: view.light ? '#fcfcfc' : undefined, width: SIZES[size].width, maxHeight: size === 'desktop' ? undefined : SIZES[size].height }}
        />
      </div>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(<Frame />)
