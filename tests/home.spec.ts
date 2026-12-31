import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { GAP } from '../src/activity/stage'
import { ALLOWED_SHARE, differs, expectNothingCut, openLike, WIDTHS } from './support'

type Day = [date: string, count: number, level: number]
const weeks: Day[][] = JSON.parse(readFileSync(new URL('activity.json', import.meta.url), 'utf8'))
const sum = (list: Day[][]) => list.flat().reduce((total, [, count]) => total + count, 0)
const label = ([date, count]: Day) =>
  `${count.toLocaleString('en-US')} ${count === 1 ? 'contribution' : 'contributions'} on ${new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })}`

const PHONE_WEEKS = 26
/** The words, the sections, and then the squares filling with color, which ends 2.2 s after load. */
const LOAD_MOTION_MS = 2500

const grid = (page: Page) => page.getByRole('group', { name: /GitHub contributions by day/ })
const dayLabel = (page: Page) => grid(page).getByRole('status')

async function squareAt(page: Page, week: number, day: number) {
  const box = (await grid(page).boundingBox())!
  const shown = page.viewportSize()!.width < 640 ? PHONE_WEEKS : weeks.length
  const first = weeks.length - shown
  const size = (box.width - GAP * (shown - 1)) / shown
  return { x: box.x + (week - first) * (size + GAP) + size / 2, y: box.y + day * (size + GAP) + size / 2 }
}

test.describe('text and links', () => {
  test('the page says exactly what the prototype says', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveTitle('Jahazel Sanchez')
    const text = (await page.getByRole('main').textContent())!.replace(/\s+/g, ' ')
    expect(text).toBe(
      [
        'I’m Jahazel Sanchez, a web developer.',
        'I studied computer science at Pomona College and graduated in 2025. Now I build web apps and write down what I learn.',
        'I’m on X (Twitter), GitHub, and LinkedIn.',
        'Work',
        'DrillMapAugust 2026',
        'A study app for the LSAT, the law school entrance exam.',
        'Notes',
        'Glossary1 word',
        'Useful words, explained simply.',
        'Activity',
        `${sum(weeks).toLocaleString('en-US')} contributions on GitHub in the past year`,
        `${sum(weeks.slice(-PHONE_WEEKS)).toLocaleString('en-US')} contributions on GitHub in the past 6 months`,
        'Less',
        'More',
        'Contact',
        'Ask me about anything on this site.',
        'Email me at jahazelsanchez1@gmail.com',
        'Copy email address',
        'Copied',
      ].join(''),
    )
    await expect(page.locator('h1 .font-semibold')).toHaveText('Jahazel Sanchez')
  })

  test('every link goes to the right place, and other sites open in a new tab', async ({ page }) => {
    await page.goto('/')
    const outside = {
      'Pomona College': 'https://www.pomona.edu/',
      'X (Twitter)': 'https://x.com/jahazel16',
      GitHub: 'https://github.com/Jahazel',
      LinkedIn: 'https://www.linkedin.com/in/jahazel-sanchez-6b402a201/',
    }
    for (const [name, href] of Object.entries(outside)) {
      const link = page.getByRole('link', { name, exact: true })
      await expect(link).toHaveAttribute('href', href)
      await expect(link).toHaveAttribute('target', '_blank')
    }
    const email = page.getByRole('link', { name: 'jahazelsanchez1@gmail.com' })
    await expect(email).toHaveAttribute('href', 'mailto:jahazelsanchez1@gmail.com')
    await expect(email).not.toHaveAttribute('target', /.*/)
    const drillmap = page.getByRole('link', { name: 'DrillMap', exact: true })
    await expect(drillmap).toHaveAttribute('href', '/drillmap')
    await expect(drillmap).not.toHaveAttribute('target', /.*/)
    await expect(page.getByRole('link', { name: 'Glossary', exact: true })).toHaveAttribute('href', '/glossary')
    await expect(page.getByRole('link')).toHaveCount(Object.keys(outside).length + 3)
  })

  test('the DrillMap name opens its page, also while the home page is still appearing', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('link', { name: 'DrillMap' }).click({ force: true })
    expect(await page.evaluate(() => document.getAnimations().length)).toBeGreaterThan(0)
    await expect(page).toHaveURL(/\/drillmap$/)
    await expect(page.getByRole('heading', { name: 'DrillMap', level: 1 })).toBeVisible()
  })
})

test.describe('light and dark', () => {
  const background = (page: Page) => page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor)

  test('a first visit is dark, and a reload keeps light with no flash', async ({ page, context }) => {
    await page.emulateMedia({ colorScheme: 'light' })
    await page.goto('/')
    await expect.poll(() => background(page)).toBe('rgb(14, 14, 14)')
    await page.getByRole('button', { name: 'Switch to light mode' }).click()
    await expect(page.getByRole('button', { name: 'Switch to dark mode' })).toBeVisible()
    await expect.poll(() => background(page)).toBe('rgb(252, 252, 252)')

    await context.route('**/assets/*.js', (route) => route.abort())
    await page.reload()
    expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe('light')
    expect(await background(page)).toBe('rgb(252, 252, 252)')
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#fcfcfc')
  })

  test('the switch works when storage is blocked', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new DOMException('Blocked', 'SecurityError')
        },
      })
    })
    await page.goto('/')
    await page.getByRole('button', { name: 'Switch to light mode' }).click()
    await expect.poll(() => background(page)).toBe('rgb(252, 252, 252)')
    await page.getByRole('button', { name: 'Switch to dark mode' }).click()
    await expect.poll(() => background(page)).toBe('rgb(14, 14, 14)')
  })
})

test.describe('copy', () => {
  test('copy confirms the copy, also to a screen reader', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await page.goto('/')
    await page.getByRole('button', { name: 'Copy email address' }).click()
    await expect(page.getByRole('status').filter({ hasText: 'Email address copied' })).toBeAttached()
    await expect(page.getByText('Copied', { exact: true })).toHaveAttribute('data-shown', 'true')
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('jahazelsanchez1@gmail.com')
    await expect(page.getByText('Copied', { exact: true })).toHaveAttribute('data-shown', 'false', { timeout: 4000 })
  })

  test('when copying is blocked, the address becomes selected', async ({ page }) => {
    await page.addInitScript(() => {
      navigator.clipboard.writeText = () => Promise.reject(new DOMException('Blocked', 'NotAllowedError'))
    })
    await page.goto('/')
    await page.getByRole('button', { name: 'Copy email address' }).click()
    await expect.poll(() => page.evaluate(() => getSelection()?.toString())).toBe('jahazelsanchez1@gmail.com')
    await expect(page.getByRole('status').filter({ hasText: 'Email address copied' })).toHaveCount(0)
  })
})

test.describe('activity', () => {
  const busy = weeks.length - 2
  const busyDay = weeks[busy].findIndex(([, count]) => count > 0)
  const emptyDay = weeks[busy].findIndex(([, count]) => count === 0)

  test('a day can be read with a mouse, and an empty day does nothing', async ({ page }) => {
    expect(busyDay).toBeGreaterThanOrEqual(0)
    await page.goto('/')
    const busySpot = await squareAt(page, busy, busyDay)
    await page.mouse.move(busySpot.x, busySpot.y)
    await expect(dayLabel(page)).toHaveText(label(weeks[busy][busyDay]))
    if (emptyDay >= 0) {
      const emptySpot = await squareAt(page, busy, emptyDay)
      await page.mouse.move(emptySpot.x, emptySpot.y)
      await expect(dayLabel(page).locator('p')).toHaveClass(/opacity-0/)
    }
  })

  test('a day can be read with a tap', async ({ browser }) => {
    const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } })
    const page = await context.newPage()
    await page.goto('/')
    const spot = await squareAt(page, busy, busyDay)
    await page.touchscreen.tap(spot.x, spot.y)
    await expect(dayLabel(page)).toHaveText(label(weeks[busy][busyDay]))
    await context.close()
  })

  test('a day can be read with the arrow keys, empty days too', async ({ page }) => {
    await page.goto('/')
    await grid(page).focus()
    await page.keyboard.press('Tab')
    await page.keyboard.press('Shift+Tab')
    const last = weeks.length - 1
    await expect(dayLabel(page)).toHaveText(label(weeks[last].at(-1)!))
    await page.keyboard.press('ArrowLeft')
    await expect(dayLabel(page)).toHaveText(label(weeks[last - 1][weeks[last].length - 1]))
    await page.keyboard.press('ArrowUp')
    await expect(dayLabel(page)).toHaveText(label(weeks[last - 1][weeks[last].length - 2]))
  })

  for (const [name, width, shown, time] of [
    ['computer', 1440, weeks.length, 'year'],
    ['phone', 390, PHONE_WEEKS, '6 months'],
  ] as const) {
    test(`a ${name} shows ${shown} weeks, and the total matches the squares`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.goto('/')
      await expect(page.getByText(/contributions on GitHub/).filter({ visible: true })).toHaveText(
        `${sum(weeks.slice(-shown)).toLocaleString('en-US')} contributions on GitHub in the past ${time}`,
      )
      await grid(page).focus()
      await page.keyboard.press('Tab')
      await page.keyboard.press('Shift+Tab')
      for (let step = 1; step < shown + 3; step++) await page.keyboard.press('ArrowLeft')
      const first = weeks.length - shown
      await expect(dayLabel(page)).toHaveText(label(weeks[first][weeks.at(-1)!.length - 1]))
      const box = (await grid(page).boundingBox())!
      const size = (box.width - GAP * (shown - 1)) / shown
      expect(box.height).toBeCloseTo(size * 7 + GAP * 6, 0)
    })
  }
})

test.describe('motion', () => {
  test('the intro appears word by word, then the rest, then the squares fill', async ({ page }) => {
    await page.goto('/')
    const animated = await page.evaluate(() =>
      document.getAnimations().map((animation) => {
        const target = (animation.effect as KeyframeEffect).target as HTMLElement
        return target.matches('[data-word]') ? 'word' : target.tagName.toLowerCase()
      }),
    )
    expect(animated).toContain('word')
    expect(animated).toContain('section')
  })

  test('with reduced motion, nothing moves', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    const moving = await page.evaluate(() =>
      document
        .getAnimations()
        .map((animation) => (animation.effect as KeyframeEffect).target as HTMLElement)
        .filter((target) => !target.classList.contains('enter'))
        .map((target) => target.className),
    )
    expect(moving).toEqual([])
    await page.waitForFunction(() => document.getAnimations().length === 0)
    const before = await grid(page).screenshot()
    await page.waitForTimeout(1500)
    expect((await grid(page).screenshot()).equals(before)).toBe(true)
  })
})

test.describe('layout', () => {
  for (const path of ['/', '/tests/worst/']) {
    for (const width of [320, 390, 768, 1440, 2560]) {
      test(`nothing is cut off or scrolls sideways at ${width}px on ${path}`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 })
        await page.goto(path)
        await expectNothingCut(page)
      })
    }

    test(`200% text on a phone fits, and the date moves below the name on ${path}`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 })
      await page.goto(path)
      await page.addStyleTag({ content: 'html { font-size: 200% !important }' })
      await expectNothingCut(page)
      const row = page.getByRole('listitem').first()
      const name = (await row.getByRole('heading').boundingBox())!
      const date = (await row.getByText(/2026/).boundingBox())!
      expect(date.y).toBeGreaterThanOrEqual(name.y + name.height - 1)
    })
  }

  test('at normal size the date stays beside the name', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 844 })
    await page.goto('/')
    const row = page.getByRole('listitem').first()
    const name = (await row.getByRole('heading').boundingBox())!
    const date = (await row.getByText('August 2026').boundingBox())!
    expect(Math.abs(date.y - name.y)).toBeLessThan(4)
  })

  test('the first line of the intro never runs under the switch', async ({ page }) => {
    for (const width of [320, 390]) {
      await page.setViewportSize({ width, height: 844 })
      await page.goto('/')
      const overlap = await page.evaluate(() => {
        const button = document.querySelector('button[aria-label^="Switch to"]')!.getBoundingClientRect()
        const range = document.createRange()
        range.selectNodeContents(document.querySelector('h1')!)
        return [...range.getClientRects()].some((line) => line.right > button.left && line.top < button.bottom)
      })
      expect(overlap).toBe(false)
    }
  })

  test('the punctuation after a logo link stays on the same line as its name', async ({ page }) => {
    await page.goto('/')
    const links = page.locator('header p a')
    await expect(links).toHaveCount(4)
    const wrapped: string[] = []
    for (let width = 320; width <= 430; width++) {
      await page.setViewportSize({ width, height: 844 })
      const names = await links.evaluateAll((all) =>
        all
          .filter((link) => {
            const punctuation = link.closest('[data-word]')!.nextElementSibling!
            if (/^\w/.test(punctuation.textContent)) return false
            return punctuation.getBoundingClientRect().top >= link.getBoundingClientRect().bottom - 1
          })
          .map((link) => link.textContent),
      )
      wrapped.push(...names.map((name) => `${name} at ${width}px`))
    }
    expect(wrapped).toEqual([])
  })

  test('the worst case shows two profiles with no gap, and the long address', async ({ page }) => {
    await page.goto('/tests/worst/')
    await expect(page.getByText(/I’m on/)).toHaveText('I’m on X (Twitter) and LinkedIn.')
    await expect(page.getByText('1 contribution on GitHub in the past year')).toBeVisible()
  })

  test('keyboard focus on a link shows no box, only an outline for high contrast', async ({ page }) => {
    await page.goto('/')
    const first = page.getByRole('link', { name: 'Pomona College' })
    await expect(first).toBeVisible()
    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')
    await expect(first).toBeFocused()
    await expect(first).toHaveCSS('outline-style', 'solid')
    await expect(first).toHaveCSS('outline-width', '1px')
    await expect(first).toHaveCSS('outline-color', 'rgba(0, 0, 0, 0)')
  })
})

test.describe('approved screenshots', () => {
  const heights = { desktop: 900, tablet: 1024, mobile: 844 }

  for (const scheme of ['dark', 'light'] as const) {
    for (const name of ['desktop', 'tablet', 'mobile'] as const) {
      test(`home in ${scheme} mode at ${WIDTHS[name]}px matches the design`, async ({ browser }, info) => {
        const page = await openLike(browser, scheme, name, heights[name])
        await page.goto('/')
        await page.waitForTimeout(LOAD_MOTION_MS)
        const shot = info.outputPath(`home-${scheme}-${name}.png`)
        expect(await differs(page, `glossary/${scheme}/home-${name}`, shot)).toBeLessThan(ALLOWED_SHARE)
        await page.context().close()
      })
    }
  }
})

test.describe('colors', () => {
  for (const [scheme, colors] of [
    ['dark', { paper: 'rgb(14, 14, 14)', ink: 'rgb(255, 255, 255)', quiet: 'rgb(125, 125, 125)', line: 'rgb(34, 34, 34)' }],
    ['light', { paper: 'rgb(252, 252, 252)', ink: 'rgb(17, 17, 17)', quiet: 'rgb(111, 111, 111)', line: 'rgb(228, 228, 228)' }],
  ] as const) {
    test(`${scheme} mode uses the colors in DESIGN.md`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' })
      if (scheme === 'light') await page.addInitScript(() => localStorage.setItem('theme', 'light'))
      await page.goto('/')
      const style = (selector: string, property: 'color' | 'backgroundColor' | 'borderTopColor') =>
        page.locator(selector).first().evaluate((element, name) => getComputedStyle(element)[name], property)
      expect(await style('html', 'backgroundColor')).toBe(colors.paper)
      expect(await style('h1', 'color')).toBe(colors.ink)
      expect(await style('section h2', 'color')).toBe(colors.quiet)
      expect(await style('section', 'borderTopColor')).toBe(colors.line)
    })
  }
})

test.describe('site files', () => {
  test('the tab icon is a thin moon in a ring, visible on dark and light tabs', async ({ page, request }) => {
    await page.goto('/')
    await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', '/favicon.svg')
    const svg = await (await request.get('/favicon.svg')).text()
    expect(svg).toContain('<circle')
    for (const [scheme, color] of [
      ['dark', 'rgb(255, 255, 255)'],
      ['light', 'rgb(17, 17, 17)'],
    ] as const) {
      await page.emulateMedia({ colorScheme: scheme })
      await page.goto('/favicon.svg')
      expect(await page.evaluate(() => getComputedStyle(document.querySelector('g')!).color)).toBe(color)
    }
  })

  test('the font license ships with the font', async ({ request }) => {
    expect((await request.get('/fonts/hanken-grotesk-latin.woff2')).ok()).toBe(true)
    const license = await (await request.get('/fonts/OFL.txt')).text()
    expect(license).toContain('Hanken Grotesk')
    expect(license).toContain('SIL Open Font License')
  })
})
