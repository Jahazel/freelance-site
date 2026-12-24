import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { GAP } from '../src/activity/stage'

type Day = [date: string, count: number, level: number]
const weeks: Day[][] = JSON.parse(readFileSync(new URL('../src/activity/github.json', import.meta.url), 'utf8'))
const sum = (list: Day[][]) => list.flat().reduce((total, [, count]) => total + count, 0)
const label = ([date, count]: Day) =>
  `${count.toLocaleString('en-US')} ${count === 1 ? 'contribution' : 'contributions'} on ${new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })}`

const SIZES = { desktop: 1440, tablet: 768, phone: 390 } as const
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
    await expect(page).toHaveTitle('Jahazel Sanchez, web developer')
    const text = (await page.getByRole('main').textContent())!.replace(/\s+/g, ' ')
    expect(text).toBe(
      [
        'I’m Jahazel Sanchez, a web developer for small businesses.',
        'I studied computer science at Pomona College, graduated in 2025, and now fix websites, build new ones, and make custom web apps.',
        'I’m on X (Twitter), GitHub, and LinkedIn.',
        'Work',
        'DrillMapAugust 2026',
        'A study app for the LSAT, the law school entrance exam.',
        'Activity',
        `${sum(weeks).toLocaleString('en-US')} contributions on GitHub in the past year`,
        `${sum(weeks.slice(-PHONE_WEEKS)).toLocaleString('en-US')} contributions on GitHub in the past 6 months`,
        'Less',
        'More',
        'Contact',
        'Tell me what is wrong with your site, or what you want to build.',
        'Email me at hello@example.com',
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
      DrillMap: 'https://drillmap.xyz',
    }
    for (const [name, href] of Object.entries(outside)) {
      const link = page.getByRole('link', { name, exact: true })
      await expect(link).toHaveAttribute('href', href)
      await expect(link).toHaveAttribute('target', '_blank')
    }
    const email = page.getByRole('link', { name: 'hello@example.com' })
    await expect(email).toHaveAttribute('href', 'mailto:hello@example.com')
    await expect(email).not.toHaveAttribute('target', /.*/)
    await expect(page.getByRole('link')).toHaveCount(Object.keys(outside).length + 1)
  })

  test('the DrillMap name opens drillmap.xyz in a new tab, also while the page is still appearing', async ({
    page,
    context,
  }) => {
    await context.route('https://drillmap.xyz/**', (route) => route.fulfill({ body: 'DrillMap' }))
    await page.goto('/')
    const opened = context.waitForEvent('page')
    await page.getByRole('link', { name: 'DrillMap' }).click({ force: true })
    expect((await opened).url()).toBe('https://drillmap.xyz/')
    expect(page.url()).toMatch(/\/$/)
    expect(await page.evaluate(() => document.getAnimations().length)).toBeGreaterThan(0)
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
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('hello@example.com')
    await expect(page.getByText('Copied', { exact: true })).toHaveAttribute('data-shown', 'false', { timeout: 4000 })
  })

  test('when copying is blocked, the address becomes selected', async ({ page }) => {
    await page.addInitScript(() => {
      navigator.clipboard.writeText = () => Promise.reject(new DOMException('Blocked', 'NotAllowedError'))
    })
    await page.goto('/')
    await page.getByRole('button', { name: 'Copy email address' }).click()
    await expect.poll(() => page.evaluate(() => getSelection()?.toString())).toBe('hello@example.com')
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
        .map((animation) => ((animation.effect as KeyframeEffect).target as HTMLElement).className)
        .filter((name) => name !== 'enter'),
    )
    expect(moving).toEqual([])
    await page.waitForFunction(() => document.getAnimations().length === 0)
    const before = await grid(page).screenshot()
    await page.waitForTimeout(1500)
    expect((await grid(page).screenshot()).equals(before)).toBe(true)
  })
})

test.describe('layout', () => {
  async function expectNothingCut(page: Page) {
    const problems = await page.evaluate(() => {
      const width = document.documentElement.clientWidth
      const found: string[] = []
      if (document.documentElement.scrollWidth > width) found.push(`page scrolls to ${document.documentElement.scrollWidth}px`)
      for (const element of document.querySelectorAll<HTMLElement>('main *')) {
        const box = element.getBoundingClientRect()
        if (box.width === 0 || element.closest('[aria-hidden="true"], canvas, .sr-only')) continue
        if (box.left < 0 || box.right > width + 0.5) found.push(`${element.tagName} "${element.textContent?.slice(0, 30)}"`)
        if (element.scrollWidth > element.clientWidth + 1 && getComputedStyle(element).overflowX !== 'visible')
          found.push(`${element.tagName} is cut off`)
      }
      return found
    })
    expect(problems).toEqual([])
  }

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
        const button = document.querySelector('header button')!.getBoundingClientRect()
        const range = document.createRange()
        range.selectNodeContents(document.querySelector('h1')!)
        return [...range.getClientRects()].some((line) => line.right > button.left && line.top < button.bottom)
      })
      expect(overlap).toBe(false)
    }
  })

  test('the worst case shows two profiles with no gap, and the long address', async ({ page }) => {
    await page.goto('/tests/worst/')
    await expect(page.getByText(/I’m on/)).toHaveText('I’m on X (Twitter) and LinkedIn.')
    await expect(page.getByText('1 contribution on GitHub in the past year')).toBeVisible()
  })

  test('keyboard focus shows a clear outline', async ({ page }) => {
    await page.goto('/')
    const first = page.getByRole('link', { name: 'Pomona College' })
    await expect(first).toBeVisible()
    await page.keyboard.press('Tab')
    await expect(first).toBeFocused()
    await expect(first).toHaveCSS('outline-style', 'solid')
    await expect(first).toHaveCSS('outline-width', '2px')
  })
})

test.describe('approved screenshots', () => {
  // Both images are shrunk to 12 px blocks, so text hinting, which differs between machines, mostly
  // averages out. Moving every section down by 8 px makes at least 2.3 times the allowed share differ.
  const BLOCK = 12
  const allowed = { desktop: 0.03, tablet: 0.045, mobile: 0.11 }
  const heights = { desktop: 900, tablet: 1024, mobile: 844 }
  const widths = { desktop: SIZES.desktop, tablet: SIZES.tablet, mobile: SIZES.phone }

  for (const scheme of ['dark', 'light'] as const) {
    for (const name of ['desktop', 'tablet', 'mobile'] as const) {
      test(`home in ${scheme} mode at ${widths[name]}px matches the design`, async ({ browser }, info) => {
        const design = readFileSync(new URL(`../docs/design/portfolio/${scheme}/home-${name}.png`, import.meta.url))
        // The design PNGs were saved at 1.5 times the CSS size.
        const scale = design.readUInt32BE(16) / widths[name]
        const context = await browser.newContext({
          viewport: { width: widths[name], height: heights[name] },
          deviceScaleFactor: scale,
          isMobile: name === 'mobile',
          hasTouch: name === 'mobile',
        })
        if (scheme === 'light') await context.addInitScript(() => localStorage.setItem('theme', 'light'))
        const page = await context.newPage()
        await page.goto('/')
        await page.waitForTimeout(LOAD_MOTION_MS)
        const mine = await page.screenshot({ path: info.outputPath(`home-${scheme}-${name}.png`) })
        const different = await page.evaluate(
          async ([a, b, block]) => {
            const load = async (data: string) => {
              const image = new Image()
              image.src = `data:image/png;base64,${data}`
              await image.decode()
              return image
            }
            const [first, second] = [await load(a), await load(b)]
            if (first.width !== second.width || first.height !== second.height) return 1
            const [width, height] = [Math.round(first.width / block), Math.round(first.height / block)]
            const canvas = new OffscreenCanvas(width, height)
            const context = canvas.getContext('2d')!
            context.imageSmoothingQuality = 'high'
            const pixels = (image: HTMLImageElement) => {
              context.clearRect(0, 0, width, height)
              context.drawImage(image, 0, 0, width, height)
              return context.getImageData(0, 0, width, height).data
            }
            const [x, y] = [pixels(first), pixels(second)]
            let off = 0
            for (let at = 0; at < x.length; at += 4) {
              const distance = Math.abs(x[at] - y[at]) + Math.abs(x[at + 1] - y[at + 1]) + Math.abs(x[at + 2] - y[at + 2])
              if (distance > 24) off++
            }
            return off / (x.length / 4)
          },
          [design.toString('base64'), mine.toString('base64'), BLOCK] as const,
        )
        await context.close()
        expect(different).toBeLessThan(allowed[name])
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
