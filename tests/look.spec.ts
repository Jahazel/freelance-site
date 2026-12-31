import { expect, test, type Locator, type Page } from '@playwright/test'

const theSwitch = (page: Page) => page.getByRole('button', { name: /^Switch to/ })
const back = (page: Page) => page.getByRole('button', { name: 'Back', exact: true })
const toTop = (page: Page) => page.getByRole('button', { name: 'Back to top', includeHidden: true })
const drillmapLink = (page: Page) => page.getByRole('link', { name: 'DrillMap', exact: true })
const lines = (page: Page) => page.locator('[data-lines] > span')
const LONG = 'Test project with a long name that needs more than one line on a phone'

const scrollPage = (page: Page, top: number) => page.evaluate((top) => scrollTo({ top, behavior: 'instant' }), top)
const scrollTop = (page: Page) => page.evaluate(() => scrollY)
const settled = (page: Page) => page.waitForFunction(() => document.getAnimations().length === 0)
const boxOf = async (locator: Locator) => (await locator.boundingBox())!

/** Goes back, and stops the page change 30 ms after its start. */
async function goBackAndPause(page: Page) {
  await page.evaluate(() => {
    const start = document.startViewTransition.bind(document)
    document.startViewTransition = (change) => {
      const transition = start(change)
      void transition.ready.then(() => {
        for (const animation of document.getAnimations()) {
          animation.pause()
          animation.currentTime = 30
        }
        document.documentElement.dataset.paused = ''
      })
      return transition
    }
  })
  await back(page).evaluate((button) => (button as HTMLElement).click())
  await expect(page.locator('html[data-paused]')).toBeAttached()
}

/** The largest change of one color channel, from 0 to 255. */
const largestChange = (page: Page, before: Buffer, after: Buffer) =>
  page.evaluate(
    async (pictures) => {
      const [first, second] = await Promise.all(
        pictures.map(async (data) => {
          const image = new Image()
          image.src = `data:image/png;base64,${data}`
          await image.decode()
          const context = new OffscreenCanvas(image.width, image.height).getContext('2d')!
          context.drawImage(image, 0, 0)
          return context.getImageData(0, 0, image.width, image.height).data
        }),
      )
      return first.reduce((most, value, at) => Math.max(most, Math.abs(value - second[at])), 0)
    },
    [before.toString('base64'), after.toString('base64')],
  )

test.describe('spacing', () => {
  for (const [device, width, { group, section, page: above }] of [
    ['phone', 390, { group: 24, section: 48, page: 64 }],
    ['tablet', 768, { group: 32, section: 64, page: 96 }],
    ['desktop', 1440, { group: 32, section: 64, page: 96 }],
  ] as const) {
    test(`every gap on a ${device} is a value of the scale`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.goto('/')
      const gap = (first: Locator, second: Locator) =>
        Promise.all([boxOf(first), boxOf(second)]).then(([a, b]) => Math.round(b.y - a.y - a.height))

      expect((await boxOf(page.locator('h1'))).y).toBe(above)
      const paragraphs = page.locator('header p')
      expect(await gap(page.locator('h1'), paragraphs.first())).toBe(8)
      expect(await gap(paragraphs.first(), paragraphs.last())).toBe(8)
      const sections = page.locator('main section')
      await expect(sections).toHaveCount(4)
      expect(await gap(page.locator('header'), sections.first())).toBe(group)
      for (const index of [0, 1, 2, 3]) {
        const label = sections.nth(index).locator('h2')
        if (index > 0) expect(await gap(sections.nth(index - 1), sections.nth(index))).toBe(group)
        expect((await boxOf(label)).y - (await boxOf(sections.nth(index))).y).toBe(13)
        expect(await gap(label, label.locator('xpath=following-sibling::*[1]'))).toBe(12)
      }
      const work = page.getByRole('listitem').first()
      expect(await gap(work.getByRole('heading'), work.locator('p').last())).toBe(4)
      const grid = page.getByRole('group', { name: /GitHub contributions/ })
      expect(await gap(grid, grid.locator('xpath=following-sibling::*[1]'))).toBe(12)

      await page.goto('/drillmap')
      await settled(page)
      const story = page.locator('article > p').filter({ hasText: 'Students add' })
      const visit = page.locator('article > p').filter({ hasText: 'Visit the site' })
      const pictures = page.locator('figure')
      expect((await boxOf(page.locator('h1'))).y).toBe(above)
      expect(await gap(page.locator('h1'), story)).toBe(12)
      expect(await gap(story, visit)).toBe(8)
      expect(await gap(visit, pictures.first())).toBe(group)
      expect(await gap(pictures.nth(0), pictures.nth(1))).toBe(section)
      expect(await gap(pictures.nth(0).locator('div'), pictures.nth(0).locator('figcaption'))).toBe(12)
    })
  }
})

test.describe('light and dark switch', () => {
  for (const width of [390, 1440]) {
    test(`it never moves or fades on a page change or a scroll at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 600 })
      await page.goto('/')
      await settled(page)
      await page.evaluate(() => {
        const button = document.querySelector('button[aria-label^="Switch to"]')!
        const seen = new Set<string>()
        const look = () => {
          const { x, y, width } = button.getBoundingClientRect()
          let opacity = 1
          for (let part: Element | null = button; part; part = part.parentElement) opacity *= Number(getComputedStyle(part).opacity)
          seen.add([x, y, width, opacity, button.isConnected].join())
          requestAnimationFrame(look)
        }
        look()
        Object.assign(window, { seen })
      })
      await scrollPage(page, 200)
      await drillmapLink(page).evaluate((link) => (link as HTMLElement).click())
      await expect(page).toHaveURL(/\/drillmap$/)
      await page.waitForTimeout(1500)
      await scrollPage(page, 700)
      await page.waitForTimeout(700)
      await back(page).click()
      await page.waitForTimeout(1000)
      const seen = await page.evaluate(() => [...(window as unknown as { seen: Set<string> }).seen])
      expect(seen).toHaveLength(1)
      const [x, , size, opacity] = seen[0].split(',').map(Number)
      expect(opacity).toBe(1)
      expect(x + size).toBeGreaterThan(width - 60)
    })
  }

  for (const width of [390, 768]) {
    test(`the page that leaves is never drawn over it at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 500 })
      await page.goto('/')
      await settled(page)
      await scrollPage(page, 100)
      await drillmapLink(page).evaluate((link) => (link as HTMLElement).click())
      await expect(page).toHaveURL(/\/drillmap$/)
      await page.waitForTimeout(1500)
      await page.locator('figure').nth(1).evaluate((figure) => figure.scrollIntoView({ block: 'start', behavior: 'instant' }))
      await page.waitForTimeout(700)
      const circle = await boxOf(theSwitch(page).locator('xpath=preceding-sibling::span'))
      // A strip through the middle, with the thin line at both ends of the circle.
      const clip = { x: circle.x - 1, y: circle.y + circle.height / 2 - 1, width: circle.width + 2, height: 2 }
      const before = await page.screenshot({ clip })
      await goBackAndPause(page)
      expect(await largestChange(page, before, await page.screenshot({ clip }))).toBeLessThan(30)
    })
  }

  test('it works with a keyboard and shows a round outline, on both pages', async ({ page }) => {
    for (const path of ['/', '/drillmap']) {
      await page.goto(path)
      await theSwitch(page).focus()
      await page.keyboard.press('Shift+Tab')
      await page.keyboard.press('Tab')
      await expect(theSwitch(page)).toBeFocused()
      await expect(theSwitch(page)).toHaveCSS('outline-style', 'solid')
      await expect(theSwitch(page)).toHaveCSS('outline-width', '1px')
      const { width, height } = await boxOf(theSwitch(page))
      expect(width).toBe(height)
      const radius = await theSwitch(page).evaluate((button) => parseFloat(getComputedStyle(button).borderTopLeftRadius))
      expect(radius).toBeGreaterThanOrEqual(width / 2)
      const before = await page.evaluate(() => document.documentElement.dataset.theme ?? 'dark')
      await page.keyboard.press('Enter')
      await expect.poll(() => page.evaluate(() => document.documentElement.dataset.theme)).not.toBe(before)
      await expect(theSwitch(page)).toBeFocused()
    }
  })

  test('its background shows only on a small screen, after a scroll', async ({ page }) => {
    const background = theSwitch(page).locator('xpath=preceding-sibling::span')
    await page.setViewportSize({ width: 390, height: 600 })
    await page.goto('/')
    await expect(background).toHaveCSS('opacity', '0')
    await scrollPage(page, 1)
    await expect(background).toHaveCSS('opacity', '1')
    await scrollPage(page, 0)
    await expect(background).toHaveCSS('opacity', '0')
    await page.setViewportSize({ width: 1024, height: 600 })
    await expect(background).toBeHidden()
  })
})

test.describe('icons', () => {
  test('the circle is hidden at rest, draws on hover and on press, and the icon keeps its size', async ({ page }) => {
    await page.goto('/drillmap')
    await page.mouse.move(700, 500)
    for (const scroll of [0, 600]) {
      await scrollPage(page, scroll)
      await expect(toTop(page)).toHaveCSS('opacity', scroll ? '1' : '0')
      await settled(page)
      for (const button of [back(page), theSwitch(page), ...(scroll ? [toTop(page)] : [])]) {
        const icon = button.locator('xpath=(self::*[.//*]|self::*[not(*)]/..)').locator('svg')
        const circle = icon.locator('> circle')
        const offset = () => circle.evaluate((element) => parseFloat(getComputedStyle(element).strokeDashoffset))
        const size = async () => {
          const [{ width }, shape] = [await boxOf(icon), await boxOf(icon.locator('> :last-child'))]
          return [width, shape.width, shape.height].map((value) => Math.round(value * 10) / 10)
        }
        const atRest = await size()
        expect(atRest[0]).toBe(22)
        expect(await offset()).toBeGreaterThan(1)
        const box = await boxOf(button)
        await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
        await expect.poll(offset).toBe(0)
        expect(await size()).toEqual(atRest)
        await page.mouse.move(700, 500)
        await expect.poll(offset).toBeGreaterThan(1)
      }
    }
  })

  test('a press draws the circle on a touch screen, and no hover stays behind', async ({ browser }) => {
    const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } })
    const page = await context.newPage()
    await page.goto('/drillmap')
    await settled(page)
    const offset = () =>
      theSwitch(page).locator('svg > circle').evaluate((element) => parseFloat(getComputedStyle(element).strokeDashoffset))
    const { x, y } = await boxOf(theSwitch(page))
    // This device has no hover, so only the press can draw the circle.
    await page.mouse.move(x + 11, y + 11)
    await page.waitForTimeout(200)
    expect(await offset()).toBeGreaterThan(1)
    await page.mouse.down()
    await expect.poll(offset).toBe(0)
    await page.mouse.up()
    await expect.poll(offset).toBeGreaterThan(1)
    await context.close()
  })
})

test.describe('section lines', () => {
  const current = (page: Page) =>
    lines(page).evaluateAll((all) => all.flatMap((line, index) => (getComputedStyle(line).opacity === '1' ? [index] : [])))

  test('each home page section has its turn', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 500 })
    await page.goto('/')
    await expect(lines(page)).toHaveCount(4)
    await expect.poll(() => current(page)).toEqual([0])
    const longest = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)
    const seen = new Set<number>()
    for (let top = 0; top <= longest; top += 20) {
      await scrollPage(page, top)
      await page.waitForTimeout(50)
      await settled(page)
      for (const index of await current(page)) seen.add(index)
    }
    expect([...seen]).toEqual([0, 1, 2, 3])
  })

  test('each picture of a project has its turn, and the current line is the long one', async ({ page }) => {
    await page.goto('/drillmap')
    await expect(lines(page)).toHaveCount(4)
    await settled(page)
    const seen: number[] = []
    for (const index of [0, 1, 2, 3]) {
      await page.locator('figure').nth(index).evaluate((figure) => figure.scrollIntoView({ block: 'center', behavior: 'instant' }))
      await page.waitForTimeout(100)
      await settled(page)
      seen.push(...(await current(page)))
      const widths = await lines(page).evaluateAll((all) => all.map((line) => Math.round(line.getBoundingClientRect().width)))
      expect(widths).toEqual([0, 1, 2, 3].map((at) => (at === index ? 32 : 13)))
    }
    expect(seen).toEqual([0, 1, 2, 3])
  })

  test('they are hidden below 1024 px, and when the page cannot scroll', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 500 })
    await page.goto('/')
    await expect(lines(page).first()).toBeVisible()
    await page.setViewportSize({ width: 1023, height: 500 })
    await expect(lines(page).first()).toBeHidden()
    await page.setViewportSize({ width: 1440, height: 1200 })
    await expect(lines(page).first()).toBeHidden()
    await page.setViewportSize({ width: 1440, height: 4000 })
    await page.goto('/drillmap')
    await settled(page)
    await expect(lines(page).first()).toBeHidden()
  })

  test('a project with one picture or none has no lines', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 500 })
    for (const name of ['Bo', 'Đặng Phở & Bánh Mì 王秀英']) {
      await page.goto('/tests/worst/')
      await page.getByRole('link', { name, exact: true }).click()
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(name)
      await expect(lines(page)).toHaveCount(0)
    }
  })
})

test.describe('back to top', () => {
  test('it appears at the first scroll and goes to the top', async ({ page }) => {
    await page.goto('/drillmap')
    await expect(toTop(page)).toHaveCSS('opacity', '0')
    await scrollPage(page, 1)
    await expect(toTop(page)).toHaveCSS('opacity', '1')
    await scrollPage(page, 1500)
    await toTop(page).click()
    await expect.poll(() => scrollTop(page), { intervals: [20] }).toBeLessThan(1500)
    expect(await scrollTop(page)).toBeGreaterThan(0)
    await expect.poll(() => scrollTop(page)).toBe(0)
    await expect(toTop(page)).toHaveCSS('opacity', '0')
    await expect(page.getByRole('heading', { level: 1 })).toBeFocused()
  })

  for (const [way, byHand] of [
    ['the wheel', (page: Page) => page.mouse.wheel(0, 40)],
    ['the keyboard', (page: Page) => page.keyboard.press('ArrowDown')],
  ] as const) {
    test(`it stops when the visitor scrolls with ${way}`, async ({ page }) => {
      await page.goto('/drillmap')
      await scrollPage(page, 2000)
      await toTop(page).click()
      await expect.poll(() => scrollTop(page), { intervals: [10] }).toBeLessThan(1950)
      await byHand(page)
      await page.waitForTimeout(1500)
      expect(await scrollTop(page)).toBeGreaterThan(100)
    })
  }

  test('with reduced motion it jumps', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/drillmap')
    await scrollPage(page, 1500)
    await toTop(page).click()
    expect(await scrollTop(page)).toBe(0)
  })

  test('with reduced motion only the color still fades, faster on a press', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/drillmap')
    await expect(toTop(page)).toHaveCSS('transition-property', 'color')
    await expect(toTop(page)).toHaveCSS('transition-duration', '0.45s')
    await scrollPage(page, 600)
    await toTop(page).hover()
    await page.mouse.down()
    await expect(toTop(page)).toHaveCSS('transition-duration', '0.1s')
  })

  test('it fades out with the page when the visitor leaves from the end', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 600 })
    await page.goto('/')
    await drillmapLink(page).click()
    await expect(page).toHaveURL(/\/drillmap$/)
    await page.waitForTimeout(1500)
    await scrollPage(page, 100_000)
    await page.waitForTimeout(700)
    const clip = await boxOf(toTop(page))
    const before = await page.screenshot({ clip })
    await goBackAndPause(page)
    expect(await largestChange(page, before, await page.screenshot({ clip }))).toBeLessThan(30)
  })

  test('the home page has none', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 600 })
    await page.goto('/')
    await scrollPage(page, 200)
    await expect(toTop(page)).toHaveCount(0)
  })
})

test.describe('long title', () => {
  for (const [width, text] of [
    [320, '100%'],
    [390, '100%'],
    [390, '200%'],
    [768, '100%'],
  ] as const) {
    test(`it never touches the switch at ${width}px with ${text} text`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 })
      await page.goto('/tests/worst/')
      await page.addStyleTag({ content: `html { font-size: ${text} !important }` })
      await page.getByRole('link', { name: LONG, exact: true }).click()
      const title = page.getByRole('heading', { level: 1 })
      await expect(title).toHaveText(LONG)
      if (width < 640) expect(await title.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(true)
      await expect(title).toHaveCSS('text-overflow', 'ellipsis')
      await settled(page)
      const circle = theSwitch(page).locator('xpath=preceding-sibling::span')
      for (const scroll of [0, 600]) {
        await scrollPage(page, scroll)
        await page.waitForTimeout(100)
        await settled(page)
        const [name, moon] = [await boxOf(back(page)), await boxOf(scroll ? circle : theSwitch(page))]
        const apart = name.x + name.width <= moon.x || name.y >= moon.y + moon.height
        expect(apart).toBe(true)
      }
    })
  }

  test('the date stays clear of the switch below a notch', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    const cdp = await page.context().newCDPSession(page)
    await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 47, left: 0, right: 0, bottom: 34 } })
    await page.goto('/drillmap')
    const [date, moon] = [await boxOf(page.getByText('August 2026')), await boxOf(theSwitch(page))]
    expect(moon.y).toBeGreaterThanOrEqual(47)
    expect(date.y).toBeGreaterThanOrEqual(moon.y + moon.height)
    await scrollPage(page, 600)
    await settled(page)
    const up = await boxOf(toTop(page))
    expect(up.y + up.height).toBeLessThanOrEqual(844 - 34)
  })
})
