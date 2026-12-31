import { expect, test, type Locator, type Page } from '@playwright/test'
import { expectNothingCut } from './support'

const INK = { dark: 'rgb(255, 255, 255)', light: 'rgb(17, 17, 17)' }
const WORST_NAME = 'Retrieval-augmented generation (RAG)'
const MARK_PROPERTIES = /color|background|outline|shadow|decoration|fill|stroke/

const link = (page: Page, name: string) => page.getByRole('link', { name, exact: true })
const copyEmail = (page: Page) => page.getByRole('button', { name: 'Copy email address' })
const slider = (page: Page) => page.getByRole('slider', { name: 'commits', exact: true })
const settled = (page: Page) => page.waitForFunction(() => document.getAnimations().length === 0)
/** Safari scrolls to the focused element in a later frame. */
const scrolledIntoView = (page: Page) =>
  page.evaluate(() => new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))))
const title = (page: Page) => page.getByRole('heading', { level: 1 })
const tile = (page: Page, name: string) =>
  page.locator('li').filter({ has: page.getByText(name, { exact: true }) }).getByRole('link')

async function open(page: Page, path: string) {
  await page.goto(path)
  await expect(page.getByRole('button', { name: /^Switch to/ })).toBeVisible()
  await settled(page)
}

async function openWorstGlossary(page: Page) {
  await open(page, '/tests/worst/')
  await link(page, 'Glossary').click()
  await expect(title(page)).toHaveText('Glossary')
  await settled(page)
}

type Rect = { left: number; top: number; right: number; bottom: number }
type Mark = { name: string; ring: number; color: string; rect: Rect; text: string[]; outline: string; cut: string[] }

const readMark = (page: Page) =>
  page.evaluate(() => {
    const element = document.activeElement as HTMLElement
    if (element === document.body) return null
    const shows = (color: string) => !/^(transparent|rgba\(.*, 0\))$/.test(color)
    const parts = [element, ...element.querySelectorAll<HTMLElement>('*')]
    const ringed = parts.filter((part) => {
      const { outlineStyle, outlineColor } = getComputedStyle(part)
      return outlineStyle !== 'none' && shows(outlineColor)
    })
    const underlined = parts.find((part) => getComputedStyle(part).textDecorationLine === 'underline')
    const marked = ringed[0] ?? underlined ?? element
    const style = getComputedStyle(marked)
    const reach = ringed.length ? parseFloat(style.outlineOffset) + parseFloat(style.outlineWidth) : 0
    const box = marked.getBoundingClientRect()
    const rect = { left: box.left - reach, top: box.top - reach, right: box.right + reach, bottom: box.bottom + reach }
    const cut: string[] = []
    const inside = (name: string, by: { left: number; right: number; top: number; bottom: number }) => {
      if (rect.left < by.left - 0.5 || rect.right > by.right + 0.5 || rect.top < by.top - 0.5 || rect.bottom > by.bottom + 0.5)
        cut.push(name)
    }
    inside('window', { left: 0, right: document.documentElement.clientWidth, top: 0, bottom: innerHeight })
    for (let around = marked.parentElement; around && around !== document.body; around = around.parentElement)
      if (getComputedStyle(around).overflowX !== 'visible') inside(around.tagName, around.getBoundingClientRect())
    const text = parts
      .filter((part) => part instanceof SVGSVGElement || [...part.childNodes].some((child) => child.nodeType === 3 && child.nodeValue!.trim()))
      .filter((part) => !part.closest('[role="status"], .sr-only') && getComputedStyle(part).opacity !== '0')
      .map((part) => getComputedStyle(part).color)
    const { outlineStyle, outlineWidth } = getComputedStyle(element)
    return {
      name: element.getAttribute('aria-label') ?? (element.textContent!.slice(0, 40) || element.tagName),
      ring: ringed.length ? parseFloat(style.outlineWidth) : 0,
      color: style.outlineColor,
      rect,
      text,
      outline: `${outlineStyle} ${outlineWidth}`,
      cut,
    } satisfies Mark
  })

async function newLines(page: Page, before: Buffer, after: Buffer, color: string) {
  return page.evaluate(
    async ([first, second, color]) => {
      const pixels = async (data: string) => {
        const image = new Image()
        image.src = `data:image/png;base64,${data}`
        await image.decode()
        const context = new OffscreenCanvas(image.width, image.height).getContext('2d')!
        context.drawImage(image, 0, 0)
        return context.getImageData(0, 0, image.width, image.height)
      }
      const [old, now] = [await pixels(first), await pixels(second)]
      const wanted = color.match(/\d+/g)!.map(Number)
      const lines: { top: number; height: number }[] = []
      let otherColorPixels = 0
      for (let y = 0; y < now.height; y++) {
        let row = 0
        for (let x = 0; x < now.width; x++) {
          const at = (y * now.width + x) * 4
          if ([0, 1, 2].every((part) => Math.abs(now.data[at + part] - old.data[at + part]) < 6)) continue
          if (wanted.every((part, index) => Math.abs(now.data[at + index] - part) < 6)) row++
          else otherColorPixels++
        }
        if (row < 8) continue
        const last = lines.at(-1)
        if (last && last.top + last.height === y) last.height++
        else lines.push({ top: y, height: 1 })
      }
      return { heights: lines.map(({ height }) => height / devicePixelRatio), otherColorPixels }
    },
    [before.toString('base64'), after.toString('base64'), color] as const,
  )
}

async function drawnByFocus(page: Page, target: Locator, theme: 'dark' | 'light') {
  await target.evaluate((element) => element.scrollIntoView({ block: 'center', behavior: 'instant' }))
  const box = (await target.boundingBox())!
  const clip = { x: Math.max(0, box.x - 8), y: box.y - 8, width: box.width + 16, height: box.height + 16 }
  const before = await page.screenshot({ clip })
  await target.focus()
  return newLines(page, before, await page.screenshot({ clip }), INK[theme])
}

for (const theme of ['dark', 'light'] as const) {
  test.describe(`in ${theme} mode`, () => {
    test.beforeEach(({ page }) => page.addInitScript((theme) => localStorage.setItem('theme', theme), theme))

    for (const width of [320, 390, 768, 1440]) {
      test(`at ${width}px every Tab stop has a whole mark that comes and goes at once @webkit`, async ({ page }) => {
        test.slow()
        await page.setViewportSize({ width, height: 900 })
        await page.addInitScript(() => {
          const moved: string[] = []
          Object.assign(window, { moved })
          document.addEventListener('transitionrun', ({ propertyName }) => moved.push(propertyName))
        })
        const sweep = async (stops: number) => {
          const clearMoves = () => page.evaluate(() => void ((window as unknown as { moved: string[] }).moved.length = 0))
          await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
          await settled(page)
          await clearMoves()
          const seen: Mark[] = []
          await page.locator('body').evaluate((body) => {
            body.tabIndex = -1
            body.focus()
            body.removeAttribute('tabindex')
          })
          for (let step = 0; step < 40; step++) {
            await page.keyboard.press('Tab')
            await scrolledIntoView(page)
            const mark = await readMark(page)
            if (!mark) break
            seen.push(mark)
          }
          expect(seen.length).toBeGreaterThanOrEqual(stops)
          for (const { name, ring, color, text, outline, cut } of seen) {
            expect.soft(outline, `${name}: the outline for high contrast`).toBe('solid 1px')
            expect.soft(cut, `${name}: cut off`).toEqual([])
            if (!ring) continue
            expect.soft({ ring, color }, name).toEqual({ ring: 1, color: INK[theme] })
            if (!/contributions/.test(name)) for (const part of text) expect.soft(part, `${name}: its text`).toBe(INK[theme])
          }
          const moved = await page.evaluate(() => (window as unknown as { moved: string[] }).moved)
          expect.soft(moved.filter((property) => MARK_PROPERTIES.test(property))).toEqual([])
          await expectNothingCut(page)
        }
        await open(page, '/')
        await sweep(8)
        await open(page, '/drillmap')
        await sweep(3)
        await open(page, '/glossary/deterministic')
        await sweep(8)
        await openWorstGlossary(page)
        await sweep(6)
        await tile(page, WORST_NAME).click()
        await expect(title(page)).toHaveText(WORST_NAME)
        await settled(page)
        await sweep(5)
      })
    }

    test('a text link gets a 2 px underline on every line, and no box @webkit', async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 900 })
      await open(page, '/tests/worst/')
      const address = page.getByRole('link', { name: /@/ })
      const lines = await address.evaluate((element) => new Set([...element.getClientRects()].map(({ top }) => top)).size)
      expect(lines).toBeGreaterThan(1)
      const drawn = await drawnByFocus(page, address, theme)
      expect(drawn.heights).toEqual(Array(lines).fill(2))
      expect(drawn.otherColorPixels).toBe(0)
    })

    test('a glossary word gets the same underline on its name @webkit', async ({ page }) => {
      await open(page, '/glossary')
      const drawn = await drawnByFocus(page, page.getByRole('link', { name: /Deterministic/ }), theme)
      expect(drawn.heights).toEqual([2])
    })

    test('a slider gets the ring on its handle, not around the track @webkit', async ({ page }) => {
      await open(page, '/glossary/deterministic')
      await slider(page).evaluate((element) => element.scrollIntoView({ block: 'center', behavior: 'instant' }))
      const box = (await slider(page).boundingBox())!
      const at = (left: number, wide: number) => ({ x: box.x + left, y: box.y - 6, width: wide, height: box.height + 12 })
      const handle = 8 + ((box.width - 8) * 9) / 19 - 4
      const areas = [at(-8, handle - 8), at(handle - 12, 24), at(handle + 16, box.width - handle - 8)]
      const shots = () => Promise.all(areas.map((clip) => page.screenshot({ clip })))
      const before = await shots()
      await slider(page).focus()
      const after = await shots()
      expect(after[0].equals(before[0])).toBe(true)
      expect(after[2].equals(before[2])).toBe(true)
      expect(after[1].equals(before[1])).toBe(false)
    })
  })
}

test('a focused link keeps its underline while the mouse is over it, and hover still works after that @webkit', async ({ page }) => {
  await open(page, '/')
  const target = link(page, 'DrillMap')
  const box = (await target.boundingBox())!
  const clip = { x: box.x - 8, y: box.y - 4, width: box.width + 16, height: box.height + 8 }
  const plain = await page.screenshot({ clip })
  await target.focus()
  const focused = await page.screenshot({ clip })
  await target.hover()
  await settled(page)
  expect((await page.screenshot({ clip })).equals(focused)).toBe(true)
  await target.blur()
  await settled(page)
  const hovered = await page.screenshot({ clip })
  expect(hovered.equals(focused)).toBe(false)
  expect(hovered.equals(plain)).toBe(false)
  await page.mouse.move(0, 0)
  await page.waitForTimeout(50)
  await settled(page)
  expect((await page.screenshot({ clip })).equals(plain)).toBe(true)
})

test('the ring of a copy button fits the word that shows @webkit', async ({ page }) => {
  await page.addInitScript(() => {
    navigator.clipboard.writeText = () => Promise.resolve()
  })
  await open(page, '/')
  await copyEmail(page).focus()
  const fits = async (word: string) => {
    const box = (await copyEmail(page).getByText(word, { exact: word === 'Copied' }).boundingBox())!
    const { ring, rect } = (await readMark(page))!
    expect(ring).toBe(1)
    expect(rect.left).toBeCloseTo(box.x - 4, 0)
    expect(rect.right).toBeCloseTo(box.x + box.width + 4, 0)
    return rect.right - rect.left
  }
  const short = await fits('Copy')
  await page.keyboard.press('Enter')
  await expect(copyEmail(page).getByText('Copied', { exact: true })).toHaveCSS('opacity', '1')
  expect(await fits('Copied')).toBeGreaterThan(short + 5)
})

test('a mouse click shows no mark @webkit', async ({ page }) => {
  const expectNoMark = async (target: Locator) => {
    await target.hover()
    await page.mouse.down()
    expect(await target.evaluate((element) => element.matches(':focus-visible'))).toBe(false)
    await expect(target).toHaveCSS('outline-style', 'none')
    await page.mouse.move(0, 0)
    await page.mouse.up()
  }
  await open(page, '/')
  await expectNoMark(link(page, 'DrillMap'))
  await expectNoMark(copyEmail(page))
  await open(page, '/glossary/deterministic')
  for (const name of ['Back', 'Ask again']) await expectNoMark(page.getByRole('button', { name, exact: true }))
})

test('the page title takes the focus without a mark @webkit', async ({ page }) => {
  await open(page, '/')
  await link(page, 'DrillMap').focus()
  await page.keyboard.press('Enter')
  await expect(title(page)).toBeFocused()
  await expect(title(page)).toHaveCSS('outline-style', 'none')
  await expect(title(page)).toHaveCSS('text-decoration-line', 'none')
  await expect(title(page).locator('xpath=preceding-sibling::span').locator('svg')).toHaveCSS('color', 'rgb(125, 125, 125)')
})
