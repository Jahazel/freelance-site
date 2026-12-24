import { readFile, rename, writeFile } from 'node:fs/promises'

export type Day = [date: string, count: number, level: number]

export const LOGIN = 'Jahazel'
export const WEEKS = 53
export const FILE = new URL('../src/activity/github.json', import.meta.url)

const QUERY = `query($login: String!) {
  user(login: $login) {
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date weekday contributionCount contributionLevel } }
      }
    }
  }
}`

const LEVELS: Record<string, number> = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
}

const DAY_MS = 86_400_000

function fail(reason: string): never {
  throw new Error(`GitHub sent a strange answer: ${reason}`)
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

function field(value: unknown, key: string): unknown {
  if (!isObject(value) || !(key in value)) fail(`it has no "${key}"`)
  return value[key]
}

function toDay(raw: unknown, weekday: number): Day {
  const date = field(raw, 'date')
  const count = field(raw, 'contributionCount')
  const name = field(raw, 'contributionLevel')
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) fail(`the date ${JSON.stringify(date)} is not a day`)
  if (field(raw, 'weekday') !== weekday || new Date(date).getUTCDay() !== weekday)
    fail(`${date} is not in its place in the week`)
  if (typeof count !== 'number' || !Number.isSafeInteger(count) || count < 0)
    fail(`${date} has the count ${JSON.stringify(count)}`)
  const level = typeof name === 'string' ? LEVELS[name] : undefined
  if (level === undefined) fail(`${date} has the level ${JSON.stringify(name)}`)
  if ((level === 0) !== (count === 0)) fail(`${date} has ${count} contributions but level ${name}`)
  return [date, count, level]
}

/** Reads GitHub's GraphQL answer and returns the last 53 weeks, or throws when the answer looks wrong. */
export function toWeeks(answer: unknown): Day[][] {
  if (isObject(answer) && answer.errors !== undefined) fail('it holds errors')
  const user = field(field(answer, 'data'), 'user')
  if (user === null) fail(`there is no user ${LOGIN}`)
  const calendar = field(field(user, 'contributionsCollection'), 'contributionCalendar')
  const total = field(calendar, 'totalContributions')
  const rawWeeks = field(calendar, 'weeks')
  if (!Array.isArray(rawWeeks) || rawWeeks.length < WEEKS) fail(`it has fewer than ${WEEKS} weeks`)

  const weeks = rawWeeks.map((week, index) => {
    const days = field(week, 'contributionDays')
    const full = index < rawWeeks.length - 1
    if (!Array.isArray(days) || days.length === 0 || days.length > 7 || (full && days.length < 7))
      fail(`week ${index + 1} does not have the right number of days`)
    return days.map((day, weekday) => toDay(day, weekday))
  })

  const days = weeks.flat()
  days.forEach(([date], index) => {
    if (index > 0 && Date.parse(date) - Date.parse(days[index - 1][0]) !== DAY_MS) fail(`a day is missing before ${date}`)
  })
  if (total !== days.reduce((sum, [, count]) => sum + count, 0)) fail('the total does not match the days')
  return weeks.slice(-WEEKS)
}

export const format = (weeks: Day[][]) => `[\n${weeks.map((week) => JSON.stringify(week)).join(',\n')}\n]\n`

export async function ask(token: string, login = LOGIN): Promise<unknown> {
  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { authorization: `bearer ${token}`, 'content-type': 'application/json', 'user-agent': 'freelance-site' },
    body: JSON.stringify({ query: QUERY, variables: { login } }),
  })
  if (!response.ok) throw new Error(`GitHub answered ${response.status} ${response.statusText}`)
  return response.json()
}

/** Writes the file only when the days changed. Returns whether it wrote. */
export async function refresh({ file, answer }: { file: URL; answer: () => Promise<unknown> }): Promise<boolean> {
  const text = format(toWeeks(await answer()))
  const before = await readFile(file, 'utf8').catch(() => null)
  if (before === text) return false
  const draft = new URL(`${file.href}.draft`)
  await writeFile(draft, text)
  await rename(draft, file)
  return true
}

if (import.meta.main) {
  const token = process.env.GITHUB_TOKEN
  if (!token) throw new Error('Set GITHUB_TOKEN to read the contribution calendar.')
  const wrote = await refresh({ file: FILE, answer: () => ask(token) })
  console.log(wrote ? 'The activity changed. Wrote src/activity/github.json.' : 'The activity did not change.')
}
