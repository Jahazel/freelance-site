import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './frame.css'

const SIZES = { desktop: [1440, undefined], tablet: [768, 1024], mobile: [390, 844] } as const
const CHOICES: Record<'size' | 'words' | 'rm', Record<string, string>> = {
  size: { desktop: 'Desktop', tablet: 'Tablet', mobile: 'Mobile' },
  words: { examples: 'With examples', launch: 'Only Deterministic' },
  rm: { 0: 'Full motion', 1: 'Reduced motion' },
}
type Name = 'size' | 'words' | 'rm'
type View = Record<Name, string>

function readView(): View {
  const params = new URLSearchParams(location.search)
  const read = (name: Name) => {
    const value = params.get(name) ?? ''
    return value in CHOICES[name] ? value : Object.keys(CHOICES[name])[0]
  }
  return { size: read('size'), words: read('words'), rm: read('rm') }
}

function Frame() {
  const [view, setView] = useState(readView)
  const page = useRef(new URLSearchParams(location.search).get('page') ?? 'glossary')
  const { size, words, rm } = view
  const srcOf = (next: View) => `./screen.html?${new URLSearchParams({ words: next.words, rm: next.rm, page: page.current })}`
  const [src, setSrc] = useState(() => srcOf(view))
  const [width, maxHeight] = SIZES[size as keyof typeof SIZES]

  useEffect(() => {
    const save = () => history.replaceState(null, '', `?${new URLSearchParams({ size, words, rm, page: page.current })}`)
    const onMessage = ({ origin, data }: MessageEvent<{ page?: string }>) => {
      if (origin !== location.origin || typeof data?.page !== 'string') return
      page.current = data.page
      save()
    }
    save()
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [size, words, rm])

  const pick = (name: Name, value: string) => {
    const next = { ...view, [name]: value }
    setView(next)
    if (name !== 'size') setSrc(srcOf(next))
  }

  return (
    <div className="frame">
      <div className="frame-toolbar">
        {(['size', 'words', 'rm'] as const).map((name) => (
          <div key={name} className="frame-group" role="group" aria-label={name}>
            {Object.entries(CHOICES[name]).map(([value, label]) => (
              <button key={value} type="button" aria-pressed={view[name] === value} onClick={() => pick(name, value)}>
                {label}
              </button>
            ))}
          </div>
        ))}
      </div>
      <div className="frame-stage">
        <iframe key={src} className="frame-screen" title="Screen" src={src} style={{ width, maxHeight }} />
      </div>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(<Frame />)
