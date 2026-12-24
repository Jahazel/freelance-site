import type { Data } from '../view'
import github from './github.json'

export type Day = { date: string; count: number; level: number }
export type Week = Day[]

const real = (github as [string, number, number][][]).map((week) =>
  week.map(([date, count, level]) => ({ date, count, level })),
)

// A nearly empty year: one contribution, on the last day.
const last = real.at(-1)?.at(-1)?.date
const quiet = real.map((week) =>
  week.map((day) => ({ ...day, count: day.date === last ? 1 : 0, level: day.date === last ? 1 : 0 })),
)

export const ACTIVITY: Record<Data, Week[]> = { demo: real, more: real, worst: quiet }

export const PHONE_WEEKS = 26

export const total = (weeks: Week[]) =>
  weeks.reduce((sum, week) => sum + week.reduce((days, day) => days + day.count, 0), 0)

const number = new Intl.NumberFormat('en-US')
const date = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })

export const showNumber = (count: number) => number.format(count)
export const showDate = (day: string) => date.format(new Date(day))
export const noun = (count: number) => (count === 1 ? 'contribution' : 'contributions')
