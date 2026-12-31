import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './frame.css'

const SIZES = { desktop: [1440, undefined], tablet: [768, 1024], mobile: [390, 844] } as const
const CHOICES: Record<'size' | 'data', Record<string, string>> = {
  size: { desktop: 'Desktop', tablet: 'Tablet', mobile: 'Mobile' },
  data: { demo: 'Demo data', worst: 'Worst case' },
}
type Name = keyof typeof CHOICES

function readView(): Record<Name, string> {
  const params = new URLSearchParams(location.search)
  const read = (name: Name) => {
    const value = params.get(name) ?? ''
    return value in CHOICES[name] ? value : Object.keys(CHOICES[name])[0]
  }
  return { size: read('size'), data: read('data') }
}

function Frame() {
  const [view, setView] = useState(readView)
  const stage = useRef<HTMLDivElement>(null)
  const { size, data } = view
  const [width, maxHeight] = SIZES[size as keyof typeof SIZES]
  const src = `./screen.html?data=${data}`

  useEffect(() => history.replaceState(null, '', `?${new URLSearchParams({ size, data })}`), [size, data])
  useLayoutEffect(() => {
    const { scrollWidth, clientWidth } = stage.current!
    stage.current!.scrollLeft = (scrollWidth - clientWidth) / 2
  }, [size])

  return (
    <div className="frame">
      <div className="frame-toolbar">
        {(['size', 'data'] as const).map((name) => (
          <div key={name} className="frame-group" role="group" aria-label={name}>
            {Object.entries(CHOICES[name]).map(([value, label]) => (
              <button key={value} type="button" aria-pressed={view[name] === value} onClick={() => setView({ ...view, [name]: value })}>
                {label}
              </button>
            ))}
          </div>
        ))}
      </div>
      <div className="frame-stage" ref={stage}>
        <iframe key={src} className="frame-screen" title="Screen" src={src} style={{ width, maxHeight }} />
      </div>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(<Frame />)
