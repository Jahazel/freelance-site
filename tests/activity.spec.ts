import { mkdtemp, readFile, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { expect, test } from '@playwright/test'
import { refresh, toWeeks, WEEKS } from '../scripts/activity.ts'

const LEVEL_NAMES = ['NONE', 'FIRST_QUARTILE', 'SECOND_QUARTILE', 'THIRD_QUARTILE', 'FOURTH_QUARTILE']
const FIRST_SUNDAY = Date.UTC(2025, 11, 21)

/** Builds an answer shaped like GitHub's: 53 weeks from a Sunday, the last week cut short on a Thursday. */
function answer(counts: Record<string, number> = {}, extra: { total?: number } = {}) {
  const weeks = Array.from({ length: WEEKS }, (_, week) => ({
    contributionDays: Array.from({ length: week === WEEKS - 1 ? 5 : 7 }, (_, weekday) => {
      const date = new Date(FIRST_SUNDAY + (week * 7 + weekday) * 86_400_000).toISOString().slice(0, 10)
      const count = counts[date] ?? 0
      return { date, weekday, contributionCount: count, contributionLevel: LEVEL_NAMES[Math.min(count, 4)] }
    }),
  }))
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0)
  return {
    data: { user: { contributionsCollection: { contributionCalendar: { totalContributions: extra.total ?? total, weeks } } } },
  }
}

const daysOf = (thing: ReturnType<typeof answer>) =>
  thing.data.user.contributionsCollection.contributionCalendar.weeks.flatMap((week) => week.contributionDays)

async function tempFile(text: string) {
  const file = pathToFileURL(join(await mkdtemp(join(tmpdir(), 'activity-')), 'github.json'))
  await writeFile(file, text)
  return file
}

test.describe('the daily activity refresh', () => {
  test('a year with one contribution keeps that day, its level, and its date', () => {
    const weeks = toWeeks(answer({ '2026-06-03': 1 }))
    expect(weeks).toHaveLength(WEEKS)
    const days = weeks.flat()
    expect(days.filter(([, count]) => count > 0)).toEqual([['2026-06-03', 1, 1]])
    expect(days[0]).toEqual(['2025-12-21', 0, 0])
    expect(days.at(-1)).toEqual(['2026-12-24', 0, 0])
    expect(weeks.at(-1)).toHaveLength(5)
  })

  test('an empty year is 53 weeks of zeros', () => {
    const weeks = toWeeks(answer())
    expect(weeks).toHaveLength(WEEKS)
    expect(weeks.flat().every(([, count, level]) => count === 0 && level === 0)).toBe(true)
  })

  test('the file holds only dates, counts, and levels', () => {
    for (const day of toWeeks(answer({ '2026-06-03': 9 })).flat()) {
      expect(day).toHaveLength(3)
      expect(day[0]).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(typeof day[1]).toBe('number')
      expect(typeof day[2]).toBe('number')
    }
  })

  const bad: [string, () => unknown][] = [
    ['an error', () => ({ errors: [{ message: 'Something went wrong' }] })],
    ['no user', () => ({ data: { user: null } })],
    ['no answer at all', () => null],
    ['too few weeks', () => {
      const thing = answer()
      thing.data.user.contributionsCollection.contributionCalendar.weeks.pop()
      return thing
    }],
    ['a missing day', () => {
      const thing = answer()
      thing.data.user.contributionsCollection.contributionCalendar.weeks[3].contributionDays.splice(2, 1)
      return thing
    }],
    ['an unknown level', () => {
      const thing = answer({ '2026-06-03': 2 })
      daysOf(thing).find(({ date }) => date === '2026-06-03')!.contributionLevel = 'FIFTH_QUARTILE'
      return thing
    }],
    ['a negative count', () => {
      const thing = answer()
      daysOf(thing)[10].contributionCount = -1
      return thing
    }],
    ['a count as text', () => {
      const thing = answer()
      Object.assign(daysOf(thing)[10], { contributionCount: '3' })
      return thing
    }],
    ['a total that does not match', () => answer({ '2026-06-03': 1 }, { total: 2 })],
  ]
  for (const [name, make] of bad) {
    test(`a bad answer from GitHub with ${name} is refused`, () => {
      expect(() => toWeeks(make())).toThrow(/strange answer/)
    })
  }

  test('a bad answer keeps the last good file', async () => {
    const file = await tempFile('last good\n')
    await expect(refresh({ file, answer: async () => ({ errors: [] }) })).rejects.toThrow(/strange answer/)
    await expect(refresh({ file, answer: () => Promise.reject(new Error('GitHub answered 502')) })).rejects.toThrow('502')
    expect(await readFile(file, 'utf8')).toBe('last good\n')
  })

  test('new numbers are written, and the same numbers write nothing', async () => {
    const file = await tempFile('old\n')
    expect(await refresh({ file, answer: async () => answer({ '2026-06-03': 1 }) })).toBe(true)
    const written = await readFile(file, 'utf8')
    expect(JSON.parse(written)).toEqual(toWeeks(answer({ '2026-06-03': 1 })))
    const before = (await stat(file)).mtimeMs
    expect(await refresh({ file, answer: async () => answer({ '2026-06-03': 1 }) })).toBe(false)
    expect((await stat(file)).mtimeMs).toBe(before)
  })

  test('the saved activity file is in the shape the refresh writes', async () => {
    const saved = await readFile(new URL('../src/activity/github.json', import.meta.url), 'utf8')
    const weeks: [string, number, number][][] = JSON.parse(saved)
    expect(weeks).toHaveLength(WEEKS)
    expect(saved).toBe(`[\n${weeks.map((week) => JSON.stringify(week)).join(',\n')}\n]\n`)
  })
})
