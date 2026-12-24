import github from './github.json'

export type Day = { date: string; count: number; level: number }
export type Week = Day[]

export const ACTIVITY: Week[] = (github as [string, number, number][][]).map((week) =>
  week.map(([date, count, level]) => ({ date, count, level })),
)

export const PHONE_WEEKS = 26

export const total = (weeks: Week[]) =>
  weeks.reduce((sum, week) => sum + week.reduce((days, day) => days + day.count, 0), 0)

const number = new Intl.NumberFormat('en-US')
const date = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })

export const showNumber = (count: number) => number.format(count)
export const showDate = (day: string) => date.format(new Date(day))
export const noun = (count: number) => (count === 1 ? 'contribution' : 'contributions')
