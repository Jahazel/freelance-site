import { useEffect, useLayoutEffect, useRef, useState } from 'react'

type Props = { names: string[]; current: number; onSelect: (index: number) => void }

export function Picker({ names, current, onSelect }: Props) {
  const items = useRef<(HTMLButtonElement | null)[]>([])
  const [highlight, setHighlight] = useState({ width: 0, left: 0 })
  const [ready, setReady] = useState(false)

  useLayoutEffect(() => {
    const move = () => {
      const item = items.current[current]
      if (item) setHighlight({ width: item.offsetWidth, left: item.offsetLeft })
    }
    move()
    window.addEventListener('resize', move)
    return () => window.removeEventListener('resize', move)
  }, [current])

  useEffect(() => {
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => setReady(true))
    })
    return () => cancelAnimationFrame(frame)
  }, [])

  return (
    <nav className="proto-picker" aria-label="Prototype variants" data-ready={ready ? '' : undefined}>
      <span
        className="proto-picker-highlight"
        aria-hidden="true"
        style={{ width: highlight.width, transform: `translateX(${highlight.left}px)` }}
      />
      {names.map((name, index) => (
        <button
          key={name}
          ref={(element) => {
            items.current[index] = element
          }}
          className="proto-picker-item"
          data-active={index === current ? '' : undefined}
          aria-current={index === current ? 'true' : undefined}
          onClick={() => onSelect(index)}
        >
          {name}
        </button>
      ))}
    </nav>
  )
}
