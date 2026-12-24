import type { Week } from './weeks'

/** One square: its place in the grid, its centre in pixels, and how busy the day was (0 to 4). */
export type Cell = { week: number; day: number; x: number; y: number; level: number }

export const GAP = 3
/** The drawing is larger than the grid, so the dots can leave its edges. */
export const BLEED = 24

/** After a tap there is no pointer to leave the square, so the dots stop by themselves. */
const TOUCH_SECONDS = 4
/** A sweeping mouse only starts a wave where it rests this long. */
const REST_SECONDS = 0.09
const LAP_SECONDS = 2.6
/** On load, the year fills from the oldest week to today. It waits until the empty squares show. */
const FILL = { wait: 0.9, seconds: 1.3, softWeeks: 12 }
const DOTS = 3

const WAVE = {
  /** Squares crossed in a second. */
  speed: 3.5,
  /** How many squares a wave crosses, from an empty day to the busiest day. */
  reach: [0, 1.5, 2, 2.5, 3],
  shrink: 0.1,
  glow: 0.5,
}

/** A little longer than the page's own change, so the last color is always the right one. */
const RECOLOR_SECONDS = 0.6

const rgb = (color: string) => color.match(/[\d.]+/g)!.slice(0, 3).map(Number)
function mix(from: string, to: string, amount: number) {
  if (amount <= 0) return from
  const end = rgb(to)
  return `rgb(${rgb(from).map((value, at) => Math.round(value + (end[at] - value) * amount))})`
}

/**
 * Draws the squares. The day being read becomes a circle with dots around it, and sends out one
 * soft wave. Frames run only while something moves.
 */
export function createStage(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('2d')!
  /** How far each square has become a circle, from 0 to 1. Squares at rest are not in the list. */
  const lit = new Map<Cell, number>()
  let cells: Cell[] = []
  let size = 0
  let pitch = 0
  let colors: string[] = []
  let spot: Cell | null = null
  let still = false
  let waves: { from: Cell; age: number }[] = []
  let untilWave = Infinity
  let untilRest = Infinity
  /** How long the year has been filling. It is full when this passes the wait and the fill time. */
  let filling = Infinity
  let time = 0
  let frame = 0
  let recoloring = 0
  let before = 0

  /** The page's colors as they are now, also in the middle of a change from dark to light. */
  const readColors = () => {
    const style = getComputedStyle(canvas)
    colors = [0, 1, 2, 3, 4].map((level) => style.getPropertyValue(`--color-level-${level}`).trim())
  }

  const waveAt = (cell: Cell) => {
    let lift = 0
    for (const { from, age } of waves) {
      const away = Math.hypot(cell.week - from.week, cell.day - from.day)
      const fade = 1 - away / (WAVE.reach[from.level] + 1)
      if (fade > 0) lift = Math.max(lift, Math.exp(-(((age * WAVE.speed - away) / 0.85) ** 2)) * fade)
    }
    return lift
  }

  const isFull = () => filling >= FILL.wait + FILL.seconds
  /** How much of a day's color shows, from 0 (an empty square) to 1. */
  const fillAt = (cell: Cell) => {
    if (isFull()) return 1
    const done = Math.max(0, (filling - FILL.wait) / FILL.seconds)
    const [first, last] = [cells[0].week, cells[cells.length - 1].week]
    const edge = (1 - (1 - done) ** 2) * (last - first + FILL.softWeeks)
    return Math.min(1, Math.max(0, (edge - (cell.week - first)) / FILL.softWeeks))
  }

  const paint = (cell: Cell, light: number) => {
    const wave = still ? 0 : waveAt(cell)
    const move = still ? 0 : light
    const width = size * (move > 0 ? 1 - move * 0.2 : 1 - wave * WAVE.shrink)
    const lift = Math.max(light * 0.45, wave * WAVE.glow)
    context.fillStyle = lift > 0 ? mix(colors[cell.level], colors[4], lift) : mix(colors[0], colors[cell.level], fillAt(cell))
    context.beginPath()
    context.roundRect(cell.x - width / 2, cell.y - width / 2, width, width, width * (0.2 + move * 0.3))
    context.fill()
    if (move === 0) return
    context.globalAlpha = move
    context.fillStyle = colors[4]
    // The dots run in the middle of the gap, so they never cover the next day.
    const radius = (pitch / 2) * (0.75 + 0.25 * move)
    for (let dot = 0; dot < DOTS; dot++) {
      const angle = (time / LAP_SECONDS + dot / DOTS) * Math.PI * 2
      context.beginPath()
      context.arc(cell.x + Math.cos(angle) * radius, cell.y + Math.sin(angle) * radius, size * 0.09, 0, Math.PI * 2)
      context.fill()
    }
    context.globalAlpha = 1
  }

  const draw = () => {
    const scale = canvas.width / canvas.clientWidth || 1
    context.setTransform(scale, 0, 0, scale, BLEED * scale, BLEED * scale)
    context.clearRect(-BLEED, -BLEED, canvas.clientWidth, canvas.clientHeight)
    for (const cell of cells) if (!lit.has(cell)) paint(cell, 0)
    for (const [cell, light] of lit) paint(cell, light)
  }

  const tick = (now: number) => {
    // A long frame, such as a return to this tab, must not make the dots jump.
    const seconds = Math.min(0.04, (now - before) / 1000)
    before = now
    time += seconds
    filling += seconds
    for (const wave of waves) wave.age += seconds
    waves = waves.filter(({ from, age }) => age * WAVE.speed < WAVE.reach[from.level] + 2)
    if (spot) {
      untilRest -= seconds
      untilWave -= seconds
      if (untilWave <= 0) {
        waves.push({ from: spot, age: 0 })
        untilWave = Infinity
      }
      if (!lit.has(spot)) lit.set(spot, 0)
    }
    let settling = false
    for (const [cell, light] of lit) {
      const goal = cell === spot ? 1 : 0
      const next = light + (goal - light) * (1 - Math.exp(-seconds / 0.05))
      const done = Math.abs(goal - next) < 0.01
      if (!done) settling = true
      if (done && goal === 0) lit.delete(cell)
      else lit.set(cell, done ? goal : next)
    }
    draw()
    const circling = spot !== null && untilRest > 0
    frame = circling || settling || waves.length > 0 || !isFull() ? requestAnimationFrame(tick) : 0
  }

  return {
    cells: () => cells,
    /** The square under a point in the grid. */
    find: (x: number, y: number) =>
      cells.find((cell) => Math.abs(cell.x - x) <= pitch / 2 && Math.abs(cell.y - y) <= pitch / 2),
    layout(weeks: Week[], first: number) {
      const count = weeks.length - first
      size = (canvas.clientWidth - BLEED * 2 - GAP * (count - 1)) / count
      pitch = size + GAP
      cells = weeks.flatMap((week, index) =>
        index < first
          ? []
          : week.map(({ level }, day) => ({
              week: index,
              day,
              level,
              x: (index - first) * pitch + size / 2,
              y: day * pitch + size / 2,
            })),
      )
      spot = null
      waves = []
      lit.clear()
      readColors()
      const density = window.devicePixelRatio || 1
      canvas.width = Math.round(canvas.clientWidth * density)
      canvas.height = Math.round(canvas.clientHeight * density)
      draw()
    },
    /** Reads one day, or none. `calm` only lights the square, with no movement. */
    point(cell: Cell | null, calm: boolean) {
      untilRest = Infinity
      if (cell === spot && calm === still) {
        if (cell === null || calm || frame) return
      } else {
        untilWave = REST_SECONDS
      }
      spot = cell
      still = calm
      if (calm) {
        cancelAnimationFrame(frame)
        frame = 0
        waves = []
        filling = Infinity
        lit.clear()
        if (cell) lit.set(cell, 1)
        draw()
      } else if (!frame) {
        before = performance.now()
        frame = requestAnimationFrame(tick)
      }
    },
    /** Starts with empty squares, then fills the year. */
    fill() {
      filling = 0
      if (frame) return
      before = performance.now()
      frame = requestAnimationFrame(tick)
    },
    /** Follows the page's colors until they stop changing. */
    recolor() {
      cancelAnimationFrame(recoloring)
      const end = performance.now() + RECOLOR_SECONDS * 1000
      const follow = (now: number) => {
        readColors()
        if (!frame) draw()
        if (now < end) recoloring = requestAnimationFrame(follow)
      }
      recoloring = requestAnimationFrame(follow)
    },
    restSoon() {
      untilRest = TOUCH_SECONDS
    },
    stop() {
      cancelAnimationFrame(frame)
      cancelAnimationFrame(recoloring)
    },
  }
}
