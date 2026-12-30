import { expect, test, type Locator, type Page } from '@playwright/test'

const boxOf = async (locator: Locator) => (await locator.boundingBox())!
const slider = (page: Page) => page.getByRole('slider', { name: 'commits', exact: true })
const rule = (page: Page, name: string) => page.getByRole('group', { name: 'Version of the rule' }).getByRole('button', { name, exact: true })
const bug = (page: Page) => page.getByRole('switch', { name: 'Fix the bug' })
const pictureOf = (control: Locator) => control.locator('xpath=ancestor::figure')
const prompt = (page: Page, name: string) => page.getByRole('listitem').filter({ has: page.getByRole('heading', { name, exact: true }) })
const copyOf = (page: Page, name: string) => page.getByRole('button', { name: `[copy] ${name}`, exact: true })
const results = (picture: Locator) => picture.getByRole('status')

const NAME = 'Move the rule into code'
const TEXT = 'Make formatting deterministic. Take the rule out of AGENTS.md and put it in a commit hook.'

async function openWorst(page: Page, name: string) {
  await page.goto('/tests/worst/')
  await page.getByRole('link', { name: 'Glossary', exact: true }).click()
  await page.locator('li').filter({ has: page.getByText(name, { exact: true }) }).getByRole('link').click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(name)
}

test.describe('pictures', () => {
  test.beforeEach(({ page }) => page.goto('/glossary/deterministic'))

  test('a mouse works every picture, and a screen reader can read each result', async ({ page }) => {
    const commits = pictureOf(slider(page))
    await expect(results(commits)).toHaveText(['7 of 10', '10 of 10'])
    const box = await boxOf(slider(page))
    const middle = box.y + box.height / 2
    await page.mouse.move(box.x + box.width / 2, middle)
    await page.mouse.down()
    await page.mouse.move(box.x + box.width + 20, middle, { steps: 5 })
    await page.mouse.up()
    await expect(slider(page)).toHaveValue('20')
    await expect(results(commits)).toHaveText(['14 of 20', '20 of 20'])

    const rules = pictureOf(rule(page, 'Ask'))
    await expect(rule(page, 'Shout')).toHaveAttribute('aria-pressed', 'true')
    for (const [name, text, result] of [
      ['Ask', 'Format the code before every commit.', 'Followed 3 of 5 times'],
      ['Script', 'npm run format', 'Followed 5 of 5 times'],
      ['Shout', 'ALWAYS format the code before EVERY commit. This is MANDATORY.', 'Followed 4 of 5 times'],
    ]) {
      await rule(page, name).click()
      await expect(rule(page, name)).toHaveAttribute('aria-pressed', 'true')
      await expect(rules.locator('[aria-pressed="true"]')).toHaveCount(1)
      await expect(rules.getByText(text, { exact: true })).toBeVisible()
      await expect(results(rules)).toHaveText(result)
    }

    await expect(pictureOf(bug(page)).getByText('= −10')).toHaveCount(3)
    await bug(page).click()
    await expect(bug(page)).toBeChecked()
    await expect(results(pictureOf(bug(page))).getByText('= 30')).toHaveCount(3)
    await bug(page).click()
    await expect(pictureOf(bug(page)).getByText('= −10')).toHaveCount(3)
  })

  test('the marks show the same result as the words', async ({ page }) => {
    const kept = (picture: Locator) =>
      picture.locator('svg').evaluateAll((all) => all.map((mark) => [...mark.children].findIndex((part) => getComputedStyle(part).opacity === '1')))
    const commits = pictureOf(slider(page))
    await slider(page).fill('3')
    await page.waitForFunction(() => document.getAnimations().length === 0)
    const [waiting, missed, done] = [0, 1, 2]
    const left = [done, done, missed, ...Array(17).fill(waiting)]
    const right = [done, done, done, ...Array(17).fill(waiting)]
    expect(await kept(commits)).toEqual([...left, ...right])
    await expect(results(commits)).toHaveText(['2 of 3', '3 of 3'])
  })

  test('a keyboard works every picture', async ({ page }) => {
    await slider(page).focus()
    await page.keyboard.press('ArrowRight')
    await expect(slider(page)).toHaveValue('11')
    await page.keyboard.press('Home')
    await expect(results(pictureOf(slider(page)))).toHaveText(['1 of 1', '1 of 1'])
    await page.keyboard.press('Tab')
    await expect(rule(page, 'Ask')).toBeFocused()
    await expect(rule(page, 'Ask')).toHaveCSS('outline-style', 'solid')
    await page.keyboard.press('Enter')
    await expect(rule(page, 'Ask')).toHaveAttribute('aria-pressed', 'true')
    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')
    await page.keyboard.press('Space')
    await expect(rule(page, 'Script')).toHaveAttribute('aria-pressed', 'true')
    await page.keyboard.press('Tab')
    await expect(bug(page)).toBeFocused()
    await page.keyboard.press('Space')
    await expect(bug(page)).toBeChecked()
  })

  test.describe('on a touch screen', () => {
    test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } })

    async function swipe(page: Page, from: { x: number; y: number }, by: { x: number; y: number }) {
      const cdp = await page.context().newCDPSession(page)
      const at = (step: number) => [{ x: from.x + (by.x * step) / 10, y: from.y + (by.y * step) / 10 }]
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(0) })
      for (let step = 1; step <= 10; step++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(step) })
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    }

    test('a finger works every picture', async ({ page }) => {
      const box = await boxOf(slider(page))
      expect(box.height).toBeGreaterThanOrEqual(44)
      const start = { x: box.x + box.width / 2, y: box.y + box.height / 2 }
      await swipe(page, start, { x: box.width / 2, y: 0 })
      await expect(slider(page)).toHaveValue('20')
      expect(await page.evaluate(() => scrollY)).toBe(0)
      await rule(page, 'Script').tap()
      await expect(rule(page, 'Script')).toHaveAttribute('aria-pressed', 'true')
      await bug(page).tap()
      await expect(bug(page)).toBeChecked()
    })

    test('a vertical swipe on the slider scrolls the page', async ({ page }) => {
      const box = await boxOf(slider(page))
      await swipe(page, { x: box.x + box.width * 0.8, y: box.y + box.height / 2 }, { x: 0, y: -250 })
      await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(150)
    })
  })

  test('with 200% text on a phone, the pictures stay large enough to use, and no word breaks', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.addStyleTag({ content: 'html { font-size: 200% !important }' })
    expect((await boxOf(slider(page))).width).toBeGreaterThan(150)
    const marks = await page.locator('figure svg[viewBox^="-14"]').evaluateAll((all) => all.map((mark) => mark.getBoundingClientRect().width))
    expect(Math.min(...marks)).toBeGreaterThan(20)
    const broken = await page.locator('figure').evaluateAll((figures) => {
      const found: string[] = []
      for (const figure of figures) {
        const texts = document.createTreeWalker(figure, NodeFilter.SHOW_TEXT)
        while (texts.nextNode()) {
          const text = texts.currentNode as Text
          if (text.parentElement!.closest('.sr-only')) continue
          for (const { index, 0: word } of text.data.matchAll(/\S+/g)) {
            const range = document.createRange()
            range.setStart(text, index)
            range.setEnd(text, index + word.length)
            if (new Set([...range.getClientRects()].map(({ top }) => top)).size > 1) found.push(word)
          }
        }
      }
      return found
    })
    expect(broken).toEqual([])
  })

  const change = async (page: Page) => {
    await slider(page).evaluate((input: HTMLInputElement) => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, '20')
      input.dispatchEvent(new Event('input', { bubbles: true }))
    })
    await rule(page, 'Script').evaluate((button) => (button as HTMLElement).click())
    await bug(page).evaluate((button) => (button as HTMLElement).click())
    await expect(slider(page)).toHaveValue('20')
    return page.evaluate(() =>
      document.getAnimations().map((animation) => ({
        property: (animation as CSSTransition).transitionProperty,
        ms: animation.effect!.getTiming().duration,
      })),
    )
  }

  test('the marks, the pill, and the knob move for 300 ms', async ({ page }) => {
    const running = await change(page)
    for (const property of ['opacity', 'scale', 'translate']) expect(running).toContainEqual({ property, ms: 300 })
  })

  test('with reduced motion, the pictures change at once', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    expect((await change(page)).filter(({ property }) => property !== 'color')).toEqual([])
    await expect(results(pictureOf(slider(page)))).toHaveText(['14 of 20', '20 of 20'])
  })
})

test.describe('prompts', () => {
  test('[copy] copies the whole prompt and says so, also to a screen reader', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await page.goto('/glossary/deterministic')
    const row = prompt(page, NAME)
    await copyOf(page, NAME).click()
    await expect(row.getByText('[copied]')).toHaveCSS('opacity', '1')
    await expect(row.getByText('[copy]')).toHaveCSS('opacity', '0')
    await expect(row.getByRole('status')).toHaveText('Copied')
    await expect(prompt(page, 'Split the skill').getByRole('status')).toBeEmpty()
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(TEXT)
    await expect(row.getByText('[copied]')).toHaveCSS('opacity', '0')
    await expect(row.getByRole('status')).toBeEmpty()
  })

  test('when copying is blocked, the prompt becomes selected', async ({ page }) => {
    await page.addInitScript(() => {
      navigator.clipboard.writeText = () => Promise.reject(new DOMException('Blocked', 'NotAllowedError'))
    })
    await page.goto('/glossary/deterministic')
    await copyOf(page, NAME).click()
    await expect.poll(() => page.evaluate(() => getSelection()!.toString())).toBe(TEXT)
    await expect(prompt(page, NAME).getByText('[copied]')).toHaveCSS('opacity', '0')
  })

  for (const [width, text, isWide] of [
    [1440, '100%', true],
    [768, '100%', true],
    [768, '200%', false],
    [390, '100%', false],
    [320, '100%', false],
  ] as const) {
    test(`at ${width}px with ${text} text, a prompt sits ${isWide ? 'beside' : 'below'} its explanation`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.goto('/glossary/deterministic')
      await page.addStyleTag({ content: `html { font-size: ${text} !important }` })
      const row = prompt(page, NAME)
      const [name, asks, words, copy] = await Promise.all(
        [row.getByRole('heading'), row.getByText(/^Stop relying/), row.getByText(TEXT, { exact: true }), copyOf(page, NAME)].map(boxOf),
      )
      if (isWide) {
        expect(words.x).toBeGreaterThan(asks.x + asks.width)
        expect(words.y).toBe(name.y)
        expect(copy.x).toBeGreaterThanOrEqual(words.x + words.width)
      } else {
        expect(words.x).toBe(name.x)
        expect(words.y).toBeGreaterThanOrEqual(asks.y + asks.height)
        expect(copy.y).toBeLessThan(name.y + name.height)
        expect(copy.y + copy.height).toBeLessThanOrEqual(words.y)
      }
    })
  }
})

test.describe('missing parts', () => {
  test('a section with no picture or no caption leaves nothing empty', async ({ page }) => {
    await openWorst(page, 'Retrieval-augmented generation (RAG)')
    const section = (name: string) => page.locator('section').filter({ has: page.getByRole('heading', { name, exact: true }) })
    await expect(section('No picture yet').locator('figure')).toHaveCount(0)
    await expect(section('No caption').locator('figure')).toBeVisible()
    await expect(section('No caption').locator('figcaption')).toHaveCount(0)
    const [first, second] = [await boxOf(section('No picture yet')), await boxOf(section('No caption'))]
    expect(second.y - first.y - first.height).toBe(64)
  })

  test('a word shows only the parts it has', async ({ page }) => {
    const [prompts, line] = [page.getByRole('heading', { name: 'In a prompt' }), page.locator('article > .border-t')]
    await openWorst(page, 'AX')
    await expect(prompts).toBeVisible()
    await expect(line).toHaveCount(1)
    await openWorst(page, '--dangerously-skip-permissions')
    await expect(prompts).toHaveCount(0)
    await expect(line).toHaveCount(1)
    await openWorst(page, 'Naïve RAG')
    await expect(prompts).toHaveCount(0)
    await expect(line).toHaveCount(0)
  })
})
