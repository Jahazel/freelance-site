import { expect, test, type Page } from '@playwright/test'
import { ALLOWED, differs, expectNothingCut, openLike, WIDTHS } from './support'

const title = (page: Page) => page.getByRole('heading', { level: 1 })
const back = (page: Page) => page.getByRole('button', { name: 'Back' })
const description = (page: Page) => page.locator('meta[name="description"]')
const drillmapLink = (page: Page) => page.getByRole('link', { name: 'DrillMap', exact: true })
const PAGE_MOTION_MS = 1500
const PILL_MOTION_MS = 700
/** It measures up to 0.094. A pill with no fill, or moved by 30 px, measures 0.27 or more. */
const PILL_ALLOWED = 0.18

async function expectProjectPage(page: Page) {
  await expect(page).toHaveURL(/\/drillmap$/)
  await expect(title(page)).toHaveText('DrillMap')
  await expect(page).toHaveTitle('DrillMap, Jahazel Sanchez')
  await expect(description(page)).toHaveAttribute('content', 'A study app for the LSAT, the law school entrance exam.')
}
async function expectHomePage(page: Page) {
  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByRole('heading', { name: 'Work' })).toBeVisible()
  await expect(page).toHaveTitle('Jahazel Sanchez, web developer')
  await expect(description(page)).toHaveAttribute(
    'content',
    'I’m Jahazel Sanchez, a web developer for small businesses.',
  )
}

test.describe('address', () => {
  test('a direct visit and a reload open the page, in the chosen mode', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('theme', 'light'))
    await page.goto('/drillmap')
    await expectProjectPage(page)
    const text = (await page.getByRole('article').textContent())!.replace(/\s+/g, ' ')
    expect(text).toBe(
      [
        'DrillMap',
        'August 2026',
        'A study app for the LSAT, the law school entrance exam. Students add their practice results, and it plans their next week around what they miss most. I designed and built it.',
        'Visit the site',
        '⁠',
        'The home page',
        'Checking the practice results',
        'The plan for the week',
        'Past weeks',
      ].join(''),
    )
    const visit = page.getByRole('link', { name: 'Visit the site' })
    await expect(visit).toHaveAttribute('href', 'https://drillmap.xyz')
    await expect(visit).toHaveAttribute('target', '_blank')
    await page.reload()
    await expectProjectPage(page)
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor)).toBe('rgb(252, 252, 252)')
  })

  test('a share preview reads the title and description without running the site', async ({ request }) => {
    const html = await (await request.get('/drillmap')).text()
    expect(html).toContain('<title>DrillMap, Jahazel Sanchez</title>')
    expect(html).toContain('<meta name="description" content="A study app for the LSAT, the law school entrance exam." />')
  })

  test('the address works with a slash at the end too', async ({ page }) => {
    await page.goto('/drillmap/')
    await expect(title(page)).toHaveText('DrillMap')
    await expect(page).toHaveTitle('DrillMap, Jahazel Sanchez')
  })
})

test.describe('going back', () => {
  test.use({ viewport: { width: 390, height: 600 } })

  for (const way of ['the page’s Back button', 'the browser’s Back button'] as const) {
    test(`${way} returns to the same place, with focus on DrillMap`, async ({ page }) => {
      await page.goto('/')
      await drillmapLink(page).scrollIntoViewIfNeeded()
      await page.evaluate(() => scrollBy(0, 120))
      const top = await page.evaluate(() => scrollY)
      expect(top).toBeGreaterThan(100)
      await drillmapLink(page).click()
      await expectProjectPage(page)
      await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
      await expect(title(page)).toBeFocused()

      if (way === 'the page’s Back button') await back(page).click()
      else await page.goBack()
      await expectHomePage(page)
      await expect(drillmapLink(page)).toBeFocused()
      expect(await page.evaluate(() => scrollY)).toBe(top)

      await page.goForward()
      await expectProjectPage(page)
      await page.goBack()
      await expectHomePage(page)
      expect(await page.evaluate(() => scrollY)).toBe(top)
    })
  }

  test('Back after a direct visit goes to the top of the home page', async ({ page }) => {
    await page.goto('/drillmap')
    await back(page).click()
    await expectHomePage(page)
    expect(await page.evaluate(() => scrollY)).toBe(0)
    await expect(drillmapLink(page)).toBeFocused()
    await page.goBack()
    await expectProjectPage(page)
  })

  test('a new tab opens the page by its address', async ({ page, context }) => {
    await page.goto('/')
    const opened = context.waitForEvent('page')
    await drillmapLink(page).click({ modifiers: ['ControlOrMeta'] })
    const tab = await opened
    await expectProjectPage(tab)
    await expectHomePage(page)
  })
})

test.describe('page change', () => {
  test('the title and date glide, and the new page fades in', async ({ page }) => {
    await page.goto('/')
    await page.waitForTimeout(500)
    await drillmapLink(page).click()
    await expect
      .poll(() => page.evaluate(() => document.getAnimations().map((animation) => (animation.effect as KeyframeEffect).pseudoElement)))
      .toEqual(expect.arrayContaining(['::view-transition-group(project-title)', '::view-transition-group(project-date)']))
    await expectProjectPage(page)
  })

  for (const [first, second] of [
    ['open', 'back'],
    ['back', 'open'],
  ] as const) {
    test(`a change that is interrupted (${first}, then ${second}) turns around and ends on the right page`, async ({
      page,
    }) => {
      await page.goto('/')
      await page.waitForTimeout(500)
      if (first === 'back') {
        await drillmapLink(page).click()
        await expectProjectPage(page)
        await page.waitForFunction(() => document.getAnimations().length === 0)
      }
      if (first === 'open') await drillmapLink(page).click()
      else await back(page).click()
      await page.waitForTimeout(200)
      expect(await page.evaluate(() => document.getAnimations().length)).toBeGreaterThan(0)
      if (second === 'back') await page.goBack()
      else await page.goForward()
      await page.waitForFunction(() => document.getAnimations().length === 0)
      if (second === 'back') await expectHomePage(page)
      else await expectProjectPage(page)
      await expect(page.locator('[data-page]')).toHaveCSS('opacity', '1')
      expect(await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('[style*="view-transition-name"]')].length)).toBe(0)
    })
  }

  test('a browser without View Transitions changes the page with a fade', async ({ page }) => {
    await page.addInitScript(() => {
      delete (Document.prototype as Partial<Document>).startViewTransition
    })
    await page.goto('/')
    await page.waitForTimeout(500)
    await drillmapLink(page).click()
    await expectProjectPage(page)
    const fading = await page.evaluate(() =>
      document.getAnimations().some((animation) => {
        const target = (animation.effect as KeyframeEffect).target as HTMLElement
        return target.matches('[data-page]') && (animation as CSSTransition).transitionProperty === 'opacity'
      }),
    )
    expect(fading).toBe(true)
    await page.goBack()
    await expectHomePage(page)
  })

  test('with reduced motion, the page changes at once', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await page.waitForFunction(() => document.getAnimations().length === 0)
    await drillmapLink(page).click()
    await expectProjectPage(page)
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0)
  })
})

test.describe('pill', () => {
  async function scrolledPill(page: Page) {
    await page.evaluate(() => scrollTo(0, 600))
    await page.waitForTimeout(800)
    return (await back(page).boundingBox())!
  }

  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [844, 390],
    [1440, 900],
  ]) {
    test(`at ${width}x${height} the pill stays inside the page and is easy to tap, with a long name too`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height })
      for (const name of ['DrillMap', 'Test project with a long name that needs more than one line on a phone']) {
        await page.goto('/tests/worst/')
        await page.getByRole('link', { name, exact: true }).click()
        await expect(title(page)).toHaveText(name)
        const pill = await scrolledPill(page)
        expect(pill.height).toBeGreaterThanOrEqual(44)
        expect(pill.x).toBeGreaterThanOrEqual(8)
        expect(pill.x + pill.width).toBeLessThanOrEqual(width - 8)
        expect(pill.y).toBeGreaterThanOrEqual(8)
        expect(Math.abs(pill.x + pill.width / 2 - width / 2)).toBeLessThan(12)
        await back(page).click()
        await expect(page.getByRole('heading', { name: 'Work' })).toBeVisible()
      }
    })
  }

  for (const [width, height, insets] of [
    [390, 844, { top: 47, left: 0, right: 0, bottom: 34 }],
    [844, 390, { top: 0, left: 47, right: 47, bottom: 21 }],
  ] as const) {
    test(`the pill and the text keep clear of a notch at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height })
      const cdp = await page.context().newCDPSession(page)
      await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets })
      await page.goto('/drillmap')
      expect((await title(page).boundingBox())!.x).toBeGreaterThanOrEqual(insets.left)
      const pill = await scrolledPill(page)
      expect(pill.y).toBeGreaterThanOrEqual(insets.top)
      expect(pill.x).toBeGreaterThanOrEqual(insets.left)
      expect(pill.x + pill.width).toBeLessThanOrEqual(width - insets.right)
    })
  }
})

test.describe('pictures', () => {
  test('pictures keep their space while they load', async ({ page }) => {
    let release = () => {}
    const waiting = new Promise<void>((resolve) => (release = resolve))
    await page.route('**/assets/*.png', async (route) => {
      await waiting
      await route.continue()
    })
    await page.goto('/drillmap')
    const cards = page.locator('figure > div')
    await expect(cards).toHaveCount(4)
    const before = await cards.evaluateAll((all) => all.map((card) => card.getBoundingClientRect().height))
    expect(before.every((height) => height > 200)).toBe(true)
    release()
    await page.waitForFunction(() => [...document.images].every((image) => image.complete && image.naturalWidth > 0))
    const after = await cards.evaluateAll((all) => all.map((card) => card.getBoundingClientRect().height))
    expect(after).toEqual(before)
  })

  test('a failed picture shows its description, and the site link still works', async ({ page }) => {
    await page.route('**/assets/*.png', (route) => route.abort())
    await page.goto('/drillmap')
    await expect(page.locator('figure > div').first()).toHaveText(
      "DrillMap's home page, with the headline: Your practice results, turned into next week's plan",
    )
    await expect(page.getByRole('img')).toHaveCount(0)
    await expect(page.getByRole('link', { name: 'Visit the site' })).toHaveAttribute('href', 'https://drillmap.xyz')
  })
})

test.describe('worst cases', () => {
  for (const width of [320, 390, 768, 1440]) {
    test(`a long name, a two-letter name, and a project with no pictures fit at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      for (const name of [
        'Test project with a long name that needs more than one line on a phone',
        'Bo',
        'Đặng Phở & Bánh Mì 王秀英',
      ]) {
        await page.goto('/tests/worst/')
        await page.getByRole('link', { name, exact: true }).click()
        await expect(title(page)).toHaveText(name)
        await page.waitForTimeout(PAGE_MOTION_MS)
        await expectNothingCut(page)
        const head = (await title(page).boundingBox())!
        const date = (await page.getByText(/2026$/).first().boundingBox())!
        expect(head.height).toBeLessThan(30)
        if (width > 320) expect(head.x + head.width).toBeLessThanOrEqual(date.x)
      }
      await expect(page.locator('figure')).toHaveCount(0)
      await expect(page.getByRole('link', { name: 'Visit the site' })).toBeVisible()
    })
  }

  test('a long name is cut with an ellipsis beside the arrow', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/tests/worst/')
    await page.getByRole('link', { name: /^Test project with a long name/ }).click()
    await expect(title(page)).toHaveText(/^Test project/)
    const cut = await title(page).evaluate((element) => element.scrollWidth > element.clientWidth)
    expect(cut).toBe(true)
    await expect(title(page)).toHaveCSS('text-overflow', 'ellipsis')
  })
})

test.describe('approved screenshots', () => {
  const heights = { desktop: 900, tablet: 1024, mobile: 844 }
  const long = 'Test project with a long name that needs more than one line on a phone'
  // How far each design was scrolled, found by trying every 20 px and keeping the closest match.
  const states = [
    { state: 'project', path: '/drillmap', name: null, scroll: 0 },
    { state: 'scrolled', path: '/drillmap', name: null, scroll: 520 },
    { state: 'worst-long', path: '/tests/worst/', name: long, scroll: 0 },
    { state: 'worst-long-scrolled', path: '/tests/worst/', name: long, scroll: 500 },
    { state: 'worst-nopictures', path: '/tests/worst/', name: 'Đặng Phở & Bánh Mì 王秀英', scroll: 0 },
  ] as const

  for (const scheme of ['dark', 'light'] as const) {
    for (const size of ['desktop', 'tablet', 'mobile'] as const) {
      for (const { state, path, name, scroll } of states) {
        test(`${state} in ${scheme} mode at ${WIDTHS[size]}px matches the design`, async ({ browser }, info) => {
          const page = await openLike(browser, scheme, size, heights[size])
          await page.goto(path)
          if (name) await page.getByRole('link', { name, exact: true }).click()
          await page.waitForFunction(() => [...document.images].every((image) => image.complete))
          await page.waitForTimeout(PAGE_MOTION_MS)
          await page.mouse.move(0, 0)
          if (scroll) {
            await page.evaluate((top) => scrollTo(0, top), scroll)
            await page.waitForTimeout(PILL_MOTION_MS)
          }
          const file = `${scheme}/${state}-${size}`
          const shot = info.outputPath(`${state}-${scheme}-${size}.png`)
          // Only the DrillMap story wraps one line apart here. The test projects' text wraps as in the design.
          const allowOneLineReflow = path === '/drillmap'
          expect(await differs(page, file, shot, { allowOneLineReflow })).toBeLessThan(ALLOWED[size])
          // The pill is too small to change the share for the whole screen, so it is also compared alone. The
          // long name is left out, because its "…" falls on a different letter where text runs wider.
          if (state === 'scrolled') {
            const area = (await back(page).boundingBox())!
            expect(await differs(page, file, shot, { area })).toBeLessThan(PILL_ALLOWED)
          }
          await page.context().close()
        })
      }
    }
  }
})
