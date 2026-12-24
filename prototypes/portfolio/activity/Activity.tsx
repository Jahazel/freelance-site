import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react'
import { Section } from '../Section'
import type { Theme } from '../theme/useTheme'
import { BLEED, createStage, GAP, type Cell } from './stage'
import { noun, PHONE_WEEKS, showDate, showNumber, total, type Week } from './weeks'

type Spot = { cell: Cell; width: number; still: boolean }

const arrows: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
}

const steps = ['bg-level-0', 'bg-level-1', 'bg-level-2', 'bg-level-3', 'bg-level-4']

function Total({ weeks, time, className }: { weeks: Week[]; time: string; className: string }) {
  const count = total(weeks)
  return (
    <p className={className}>
      <span className="text-ink tabular-nums">{showNumber(count)}</span> {noun(count)} on GitHub in the past{' '}
      {time}
    </p>
  )
}

function Guide() {
  return (
    <p aria-hidden="true" className="flex items-center gap-[3px]">
      <span className="mr-1.5">Less</span>
      {steps.map((step) => (
        <span key={step} className={`size-3 rounded-[20%] ${step}`} />
      ))}
      <span className="ml-1.5">More</span>
    </p>
  )
}

function Grid({ weeks, fills, theme }: { weeks: Week[]; fills: boolean; theme: Theme }) {
  const grid = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const stage = useRef<ReturnType<typeof createStage>>(null)
  // The spot stays after the label closes, so the label can fade out in place.
  const [spot, setSpot] = useState<Spot | null>(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!canvas.current || !grid.current) return
    const made = createStage(canvas.current)
    const phone = matchMedia('(width < 40rem)')
    if (fills) made.fill()
    const size = new ResizeObserver(([entry]) => {
      // A hidden page has no width yet. This runs again when it gets one.
      if (entry.contentRect.width === 0) return
      made.layout(weeks, phone.matches ? Math.max(0, weeks.length - PHONE_WEEKS) : 0)
      setOpen(false)
    })
    stage.current = made
    size.observe(grid.current)
    return () => {
      size.disconnect()
      made.stop()
    }
  }, [weeks, fills])

  // The squares are a drawing, so they follow the page's colors while those change.
  useEffect(() => stage.current?.recolor(), [theme])

  useEffect(() => {
    if (!open) return
    const onOutside = (event: Event) => {
      if (grid.current?.contains(event.target as Node)) return
      stage.current?.point(null, false)
      setOpen(false)
    }
    document.addEventListener('pointerdown', onOutside)
    return () => document.removeEventListener('pointerdown', onOutside)
  }, [open])

  const close = () => {
    stage.current?.point(null, spot?.still ?? false)
    setOpen(false)
  }

  const show = (cell: Cell, keyboard: boolean) => {
    if (!grid.current) return
    const still =
      keyboard ||
      matchMedia('(prefers-reduced-motion: reduce)').matches ||
      grid.current.closest('[data-rm="1"]') !== null
    stage.current?.point(cell, still)
    if (open && spot?.cell === cell) return
    setSpot({ cell, width: grid.current.clientWidth, still })
    setOpen(true)
  }

  const onPointer = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    const cell = stage.current?.find(event.clientX - box.left, event.clientY - box.top)
    // A day with no contributions does not react to a pointer.
    if (cell && cell.level > 0) show(cell, false)
    else close()
  }

  // The arrow keys stop on every day, so a screen reader can also read the empty ones.
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') close()
    const step = arrows[event.key]
    if (!step || !spot || event.metaKey || event.ctrlKey || event.altKey) return
    event.preventDefault()
    const next = stage.current
      ?.cells()
      .find(({ week, day }) => week === spot.cell.week + step[0] && day === spot.cell.day + step[1])
    if (next) show(next, true)
  }

  const day = spot && weeks[spot.cell.week]?.[spot.cell.day]
  return (
    <div
      ref={grid}
      role="group"
      tabIndex={0}
      aria-label="GitHub contributions by day. Use the arrow keys to read each day."
      className="@container relative touch-pan-y select-none [--weeks:var(--phone)] sm:[--weeks:var(--all)]"
      style={{ '--all': weeks.length, '--phone': Math.min(weeks.length, PHONE_WEEKS) } as CSSProperties}
      onPointerMove={onPointer}
      onPointerDown={onPointer}
      onPointerUp={(event) => event.pointerType !== 'mouse' && stage.current?.restSoon()}
      onPointerLeave={(event) => event.pointerType === 'mouse' && close()}
      onPointerCancel={close}
      onKeyDown={onKeyDown}
      onFocus={(event) => {
        const last = stage.current?.cells().at(-1)
        if (last && event.currentTarget.matches(':focus-visible')) show(last, true)
      }}
      onBlur={close}
    >
      <div
        style={{ height: `calc((100cqw - (var(--weeks) - 1) * ${GAP}px) / var(--weeks) * 7 + ${GAP * 6}px)` }}
      />
      <canvas
        ref={canvas}
        aria-hidden="true"
        className="pointer-events-none absolute z-10 max-w-none"
        style={{
          inset: -BLEED,
          width: `calc(100% + ${BLEED * 2}px)`,
          height: `calc(100% + ${BLEED * 2}px)`,
        }}
      />
      <div
        role="status"
        className="pointer-events-none absolute top-0 left-0 z-20"
        style={
          spot
            ? {
                transform: `translate(clamp(0px, calc(${spot.cell.x}px - 50%), calc(${spot.width}px - 100%)), calc(${spot.cell.y}px - 100% - 1rem))`,
              }
            : undefined
        }
      >
        {day && (
          <p
            className={`origin-bottom rounded-[5px] bg-ink px-2 whitespace-nowrap text-paper tabular-nums ${
              spot.still ? '' : 'transition-[scale,opacity] duration-125 ease-out'
            } ${open ? 'starting:scale-97 starting:opacity-0' : 'scale-97 opacity-0'} still:scale-100`}
          >
            {showNumber(day.count)}
            <span className="sr-only"> {noun(day.count)}</span>
            <span className="text-paper/62"> on {showDate(day.date)}</span>
          </p>
        )}
      </div>
    </div>
  )
}

/** With `fills`, the squares start empty and take their color from the oldest week to today. */
export function Activity({ weeks, fills, theme }: { weeks: Week[]; fills: boolean; theme: Theme }) {
  return (
    <Section id="activity" title="Activity">
      <Grid weeks={weeks} fills={fills} theme={theme} />
      <div className="mt-3.5 flex flex-wrap justify-between gap-x-6 gap-y-1 text-quiet">
        {/* Phones show fewer weeks, so they get a total that matches their squares. */}
        <Total weeks={weeks} time="year" className="max-sm:hidden" />
        <Total weeks={weeks.slice(-PHONE_WEEKS)} time="6 months" className="sm:hidden" />
        <Guide />
      </div>
    </Section>
  )
}
