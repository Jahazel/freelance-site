import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './frame.css'
import { Picker } from './Picker'
import { readView, viewParams, type FrameMessage, type ScreenMessage } from './view'

/** The versions to compare. With one version there is nothing to pick, so the picker hides. */
const names = ['Final']

const SIZES = {
  desktop: { label: 'Desktop', width: 1440, height: 900 },
  tablet: { label: 'Tablet', width: 768, height: 1024 },
  mobile: { label: 'Mobile', width: 390, height: 844 },
} as const
type Size = keyof typeof SIZES

function readSize(): Size {
  const size = new URLSearchParams(location.search).get('size')
  return size === 'tablet' || size === 'mobile' ? size : 'desktop'
}

function Frame() {
  const [size, setSize] = useState(readSize)
  const [view, setView] = useState(readView)
  const [initialSrc] = useState(
    () => `./screen.html?${new URLSearchParams(viewParams(view))}`,
  )
  const screen = useRef<HTMLIFrameElement>(null)

  useEffect(() => {
    const params = new URLSearchParams({ size, ...viewParams(view) })
    history.replaceState(null, '', `?${params}`)
    const message: FrameMessage = { type: 'view', view }
    screen.current?.contentWindow?.postMessage(message, location.origin)
  }, [size, view])

  const replay = () => {
    const message: FrameMessage = { type: 'replay' }
    screen.current?.contentWindow?.postMessage(message, location.origin)
  }
  useEffect(() => {
    const onKey = (key: string) => {
      if (key === 'r') replay()
      const number = Number(key)
      const step = key === 'ArrowRight' ? 1 : key === 'ArrowLeft' ? -1 : 0
      if (number >= 1 && number <= names.length) setView((old) => ({ ...old, variant: number - 1 }))
      else if (step !== 0)
        setView((old) => ({ ...old, variant: (old.variant + step + names.length) % names.length }))
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (!event.metaKey && !event.ctrlKey && !event.altKey) onKey(event.key)
    }
    const onMessage = (event: MessageEvent<ScreenMessage>) => {
      if (event.origin === location.origin && event.data?.type === 'key') onKey(event.data.key)
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('message', onMessage)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('message', onMessage)
    }
  }, [])

  return (
    <div className="frame">
      <div className="frame-toolbar">
        <div className="frame-group" role="group" aria-label="Screen size">
          {(Object.keys(SIZES) as Size[]).map((key) => (
            <button key={key} aria-pressed={size === key} onClick={() => setSize(key)}>
              {SIZES[key].label} {SIZES[key].width}
            </button>
          ))}
        </div>
        <div className="frame-group" role="group" aria-label="Motion">
          {[false, true].map((reducedMotion) => (
            <button
              key={String(reducedMotion)}
              aria-pressed={view.reducedMotion === reducedMotion}
              onClick={() => setView((old) => ({ ...old, reducedMotion }))}
            >
              {reducedMotion ? 'Reduced motion' : 'Full motion'}
            </button>
          ))}
        </div>
        <div className="frame-group">
          <button onClick={replay}>Play again (R)</button>
        </div>
        <div className="frame-group" role="group" aria-label="Content">
          {(['demo', 'more', 'worst'] as const).map((data) => (
            <button
              key={data}
              aria-pressed={view.data === data}
              onClick={() => setView((old) => ({ ...old, data }))}
            >
              {{ demo: 'DrillMap only', more: 'Three projects', worst: 'Worst case' }[data]}
            </button>
          ))}
        </div>
      </div>
      <div className="frame-stage">
        <iframe
          ref={screen}
          className="frame-screen"
          title="Portfolio screen"
          src={initialSrc}
          style={{ width: SIZES[size].width, maxHeight: size === 'desktop' ? undefined : SIZES[size].height }}
        />
      </div>
      {names.length > 1 && (
        <Picker
          names={names}
          current={Math.min(view.variant, names.length - 1)}
          onSelect={(variant) => setView((old) => ({ ...old, variant }))}
        />
      )}
    </div>
  )
}

createRoot(document.getElementById('root')!).render(<Frame />)
