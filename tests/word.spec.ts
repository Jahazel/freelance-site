import { expect, test, type Locator, type Page } from '@playwright/test'

const boxOf = async (locator: Locator) => (await locator.boundingBox())!
const slider = (page: Page) => page.getByRole('slider', { name: 'commits', exact: true })
const ask = (page: Page) => page.getByRole('button', { name: /^(Ask again|Start over)$/ })
const bug = (page: Page) => page.getByRole('switch', { name: 'Fix the bug' })
const pictureOf = (control: Locator) => control.locator('xpath=ancestor::figure')
const prompt = (page: Page, name: string) => page.getByRole('listitem').filter({ has: page.getByRole('heading', { name, exact: true }) })
const copyOf = (page: Page, name: string) => page.getByRole('button', { name: `[copy] ${name}`, exact: true })
const results = (picture: Locator) => picture.getByRole('status')

const visibleAnswers = (page: Page) =>
  pictureOf(ask(page))
    .getByRole('list')
    .evaluateAll((lists) =>
      lists.map((list) =>
        [...list.querySelectorAll('span')].flatMap((part) => (part.textContent && getComputedStyle(part).opacity === '1' ? [part.textContent] : [])),
      ),
    )
const centered = (control: Locator) => control.evaluate((element) => element.scrollIntoView({ block: 'center', behavior: 'instant' }))

const NAME = 'Clean up AGENTS.md'
const TEXT = 'Audit every rule in AGENTS.md. If the code already shows it, delete it. If a script could check it, make it deterministic with a lint rule, a test, or a commit hook. Break the rule once to prove the check fails, then delete the text. Keep only the rules that need judgment. Finish with a table: rule, what you did, why.'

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
    await centered(slider(page))
    const box = await boxOf(slider(page))
    const middle = box.y + box.height / 2
    await page.mouse.move(box.x + box.width / 2, middle)
    await page.mouse.down()
    await page.mouse.move(box.x + box.width + 20, middle, { steps: 5 })
    await page.mouse.up()
    await expect(slider(page)).toHaveValue('20')
    await expect(results(commits)).toHaveText(['14 of 20', '20 of 20'])

    await expect(pictureOf(bug(page)).getByText('= −10')).toHaveCount(3)
    await bug(page).click()
    await expect(bug(page)).toBeChecked()
    await expect(results(pictureOf(bug(page))).getByText('= 30')).toHaveCount(3)
    await bug(page).click()
    await expect(pictureOf(bug(page)).getByText('= −10')).toHaveCount(3)
  })

  test('Ask again adds one answer to each side, and after five it starts over', async ({ page }) => {
    const names = ['Miso', 'Olive', 'Miso', 'Pepper', 'Luna']
    const status = results(pictureOf(ask(page)))
    const expectAsked = async (count: number, spoken: string) => {
      await expect.poll(() => visibleAnswers(page)).toEqual([Array(count).fill('4'), names.slice(0, count)])
      await expect(ask(page)).toHaveText(count === 5 ? 'Start over' : 'Ask again')
      await expect(status).toHaveText(spoken)
      await expect(pictureOf(ask(page)).getByRole('listitem')).toHaveCount(2 * count)
    }
    await expectAsked(2, 'Asked 2 times. Calculator: 4. AI model: Olive.')
    for (const [count, spoken] of [
      [3, 'Asked 3 times. Calculator: 4. AI model: Miso.'],
      [4, 'Asked 4 times. Calculator: 4. AI model: Pepper.'],
      [5, 'Asked 5 times. Calculator: 4. AI model: Luna.'],
      [1, 'Asked once. Calculator: 4. AI model: Miso.'],
      [2, 'Asked 2 times. Calculator: 4. AI model: Olive.'],
    ] as const) {
      await ask(page).click()
      await expectAsked(count, spoken)
    }
  })

  test('Ask again never changes the size of its picture', async ({ page }) => {
    const before = await boxOf(pictureOf(ask(page)))
    for (let press = 0; press < 4; press++) {
      await ask(page).click()
      expect(await boxOf(pictureOf(ask(page)))).toEqual(before)
    }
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
    await ask(page).focus()
    await page.keyboard.press('Shift+Tab')
    await page.keyboard.press('Tab')
    await expect(ask(page)).toBeFocused()
    await expect(ask(page)).toHaveCSS('outline-style', 'solid')
    await expect(ask(page)).toHaveCSS('outline-width', '1px')
    await page.keyboard.press('Enter')
    await expect.poll(() => visibleAnswers(page)).toEqual([['4', '4', '4'], ['Miso', 'Olive', 'Miso']])
    await page.keyboard.press('Space')
    await expect.poll(async () => (await visibleAnswers(page))[1]).toHaveLength(4)
    await expect(ask(page)).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(bug(page)).toBeFocused()
    await page.keyboard.press('Space')
    await expect(bug(page)).toBeChecked()
    await page.keyboard.press('Tab')
    await expect(slider(page)).toBeFocused()
    await page.keyboard.press('ArrowRight')
    await expect(slider(page)).toHaveValue('11')
    await page.keyboard.press('Home')
    await expect(results(pictureOf(slider(page)))).toHaveText(['1 of 1', '1 of 1'])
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
      const insideTapAreaAbove = 7
      const button = await boxOf(ask(page))
      await page.touchscreen.tap(button.x + button.width / 2, button.y - insideTapAreaAbove)
      await expect.poll(() => visibleAnswers(page)).toEqual([['4', '4', '4'], ['Miso', 'Olive', 'Miso']])
      await centered(slider(page))
      const top = await page.evaluate(() => scrollY)
      const box = await boxOf(slider(page))
      expect(box.height).toBeGreaterThanOrEqual(44)
      const start = { x: box.x + box.width / 2, y: box.y + box.height / 2 }
      await swipe(page, start, { x: box.width / 2, y: 0 })
      await expect(slider(page)).toHaveValue('20')
      expect(await page.evaluate(() => scrollY)).toBe(top)
      await bug(page).tap()
      await expect(bug(page)).toBeChecked()
    })

    test('a vertical swipe on the slider scrolls the page', async ({ page }) => {
      await centered(slider(page))
      const top = await page.evaluate(() => scrollY)
      const box = await boxOf(slider(page))
      await swipe(page, { x: box.x + box.width * 0.8, y: box.y + box.height / 2 }, { x: 0, y: -250 })
      await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(top + 150)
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
    await ask(page).evaluate((button) => (button as HTMLElement).click())
    await bug(page).evaluate((button) => (button as HTMLElement).click())
    await expect(slider(page)).toHaveValue('20')
    return page.evaluate(() =>
      document.getAnimations().map((animation) => ({
        property: (animation as CSSTransition).transitionProperty,
        ms: animation.effect!.getTiming().duration,
      })),
    )
  }

  test('the marks, the answers, and the knob move for 300 ms', async ({ page }) => {
    const running = await change(page)
    for (const property of ['opacity', 'scale', 'translate']) expect(running).toContainEqual({ property, ms: 300 })
  })

  test('with reduced motion, the pictures change at once', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    expect((await change(page)).filter(({ property }) => property !== 'color')).toEqual([])
    expect(await visibleAnswers(page)).toEqual([['4', '4', '4'], ['Miso', 'Olive', 'Miso']])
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
    await expect(prompt(page, 'Hunt down flaky tests').getByRole('status')).toBeEmpty()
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
        [row.getByRole('heading'), row.getByText(/^The agent can miss/), row.getByText(TEXT, { exact: true }), copyOf(page, NAME)].map(boxOf),
      )
      if (isWide) {
        expect(words.x).toBeGreaterThan(asks.x + asks.width)
        expect(Math.abs(words.y - name.y)).toBeLessThanOrEqual(2)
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

test.describe('the table of prompts', () => {
  const measure = (page: Page) =>
    page.evaluate(() => {
      const table = document.querySelector('#prompts ul')!.getBoundingClientRect()
      const article = document.querySelector('article')!.getBoundingClientRect()
      const rail = document.querySelector('[data-lines]')?.getBoundingClientRect()
      return {
        left: table.left,
        right: table.right,
        width: table.width,
        offCenter: Math.abs(table.left + table.right - article.left - article.right) / 2,
        toLines: rail?.width ? rail.left - table.right : null,
        visible: document.body.getBoundingClientRect().width,
        scrolls: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      }
    })

  for (const [width, side] of [
    [320, 24],
    [390, 24],
    [768, 32],
  ] as const) {
    test(`at ${width}px it fills the page up to the side margins @webkit`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.goto('/glossary/deterministic')
      await page.waitForFunction(() => document.getAnimations().length === 0)
      const { left, right, visible, offCenter, scrolls } = await measure(page)
      expect(left).toBeCloseTo(side, 1)
      expect(visible - right).toBeCloseTo(side, 1)
      expect(offCenter).toBeLessThanOrEqual(0.1)
      expect(scrolls).toBeLessThanOrEqual(0)
    })
  }

  for (const [width, atLeast] of [
    [1024, 800],
    [1440, 960],
    [2560, 960],
  ] as const) {
    test(`at ${width}px it is centered, at least ${atLeast}px wide, and clear of the section lines @webkit`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.goto('/glossary/deterministic')
      await page.waitForFunction(() => document.getAnimations().length === 0)
      await expect(page.locator('[data-lines]')).toBeVisible()
      const { width: wide, toLines, offCenter, scrolls } = await measure(page)
      expect(wide).toBeGreaterThanOrEqual(atLeast)
      expect(wide).toBeLessThanOrEqual(960)
      expect(toLines).toBeGreaterThanOrEqual(24)
      expect(offCenter).toBeLessThanOrEqual(0.1)
      expect(scrolls).toBeLessThanOrEqual(0)
    })
  }

  test('at 1440px the explanation is 15.3rem wide, and the prompt gets the rest', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/glossary/deterministic')
    const row = prompt(page, NAME)
    const [explanation, whole] = [await boxOf(row.getByText(/^The agent can miss/)), await boxOf(row)]
    expect(explanation.width).toBeCloseTo(15.3 * 16, 0)
    expect((await boxOf(copyOf(page, NAME))).x - explanation.x - explanation.width).toBeGreaterThan(whole.width / 2)
  })

  for (const width of [390, 768, 1440]) {
    test(`at ${width}px the name, the prompt, [copy], and [copied] share one baseline @webkit`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.goto('/glossary/deterministic')
      await page.evaluate(() => document.fonts.ready)
      const baselines = (row: Locator) =>
        row.evaluate((element, isBelow) => {
          const baselineOf = (part: Element) => {
            const mark = document.createElement('span')
            mark.style.display = 'inline-block'
            part.prepend(mark)
            const { bottom } = mark.getBoundingClientRect()
            mark.remove()
            return Math.round(bottom * 100) / 100
          }
          const parts = [element.querySelector('h3')!, ...element.querySelectorAll('[data-shown]'), ...(isBelow ? [] : [element.querySelector('p.font-mono')!])]
          return parts.map(baselineOf)
        }, width < 768)
      const rows = await page.locator('#prompts li').all()
      expect(rows).toHaveLength(3)
      for (const row of rows) {
        const found = await baselines(row)
        expect(found).toHaveLength(width < 768 ? 3 : 4)
        expect(new Set(found).size, found.join(', ')).toBe(1)
      }
    })
  }

  for (const width of [390, 768, 1440]) {
    test(`at ${width}px every [copy] ends at the right edge, also beside a very short prompt @webkit`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await openWorst(page, 'Retrieval-augmented generation (RAG)')
      await page.waitForFunction(() => document.getAnimations().length === 0)
      const { right } = await measure(page)
      const ends = await page.locator('#prompts [data-shown="true"]').evaluateAll((all) => all.map((part) => part.getBoundingClientRect().right))
      expect(ends).toHaveLength(2)
      for (const end of ends) expect(end).toBeCloseTo(right, 0)
    })
  }
})

test.describe('one column', () => {
  const edges = (page: Page, parts: string) =>
    page.locator(parts).evaluateAll((all) =>
      all.map((part) => {
        const { left, right } = part.getBoundingClientRect()
        return [left, right].map((edge) => Math.round(edge * 10) / 10)
      }),
    )
  const PARTS = 'article > p, article section:not(#prompts) > h2, article section > div > p, article figure > div'

  for (const [width, text, isFull] of [
    [320, '100%', false],
    [390, '100%', false],
    [390, '200%', false],
    [768, '100%', true],
    [1440, '100%', true],
    [2560, '100%', true],
  ] as const) {
    test(`at ${width}px with ${text} text, text and pictures have the same edges in the middle`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      for (const word of ['Deterministic', 'Retrieval-augmented generation (RAG)']) {
        if (word === 'Deterministic') await page.goto('/glossary/deterministic')
        else await openWorst(page, word)
        await page.addStyleTag({ content: `html { font-size: ${text} !important }` })
        await page.waitForFunction(() => document.getAnimations().length === 0)
        const found = await edges(page, PARTS)
        expect(found.length).toBeGreaterThan(8)
        const [left, right] = found[0]
        for (const part of found) expect(part).toEqual([left, right])
        if (isFull) expect(right - left).toBe(672)
        else expect(left).toBe(text === '200%' ? 48 : 24)
        const visible = await page.evaluate(() => document.body.getBoundingClientRect().width)
        expect(Math.abs(left - (visible - right))).toBeLessThanOrEqual(0.2)
      }
    })
  }

  test('each caption is centered below its picture', async ({ page }) => {
    await page.goto('/glossary/deterministic')
    const captions = await page.locator('figure').evaluateAll((figures) =>
      figures.map((figure) => {
        const range = document.createRange()
        range.selectNodeContents(figure.querySelector('figcaption')!)
        const [text, box] = [range.getBoundingClientRect(), figure.firstElementChild!.getBoundingClientRect()]
        return { below: Math.round(text.top - box.bottom), off: Math.abs(text.left + text.right - box.left - box.right) / 2 }
      }),
    )
    expect(captions).toHaveLength(4)
    for (const { below, off } of captions) {
      expect(below).toBeGreaterThanOrEqual(12)
      expect(below).toBeLessThan(20)
      expect(off).toBeLessThan(1)
    }
  })

  test('the glossary, DrillMap, and the home page keep their width', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    for (const [path, part] of [
      ['/glossary', 'article'],
      ['/drillmap', 'article'],
      ['/', 'main section'],
    ]) {
      await page.goto(path)
      expect((await boxOf(page.locator(part).first())).width).toBe(820)
    }
  })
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

  test('the paragraphs of a section are 8 px apart, and all come before its picture', async ({ page }) => {
    await openWorst(page, 'Retrieval-augmented generation (RAG)')
    await page.waitForFunction(() => document.getAnimations().length === 0)
    const section = page.locator('#long')
    const [first, second, picture] = await Promise.all(
      [section.getByText(/^The setting/), section.getByText('Code has nothing to interpret.'), section.locator('figure')].map(boxOf),
    )
    expect(second.y - first.y - first.height).toBe(8)
    expect(picture.y - second.y - second.height).toBe(24)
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
