import { expect, test, type Locator, type Page } from '@playwright/test'
import { ALLOWED_SHARE, designHeight, differs, expectNothingCut, openLike, WIDTHS } from './support'

const title = (page: Page) => page.getByRole('heading', { level: 1 })
const back = (page: Page) => page.getByRole('button', { name: 'Back', exact: true })
const homeButton = (page: Page) => page.getByRole('link', { name: 'Home', exact: true })
const theSwitch = (page: Page) => page.getByRole('button', { name: /^Switch to/ })
const glossaryLink = (page: Page) => page.getByRole('link', { name: 'Glossary', exact: true })
const wordLink = (page: Page) => page.getByRole('link', { name: /^Deterministic/ })
const drillmapLink = (page: Page) => page.getByRole('link', { name: 'DrillMap', exact: true })
const scrollTop = (page: Page) => page.evaluate(() => scrollY)
const scrollPage = (page: Page, top: number) => page.evaluate((top) => scrollTo({ top, behavior: 'instant' }), top)
const settled = (page: Page) => page.waitForFunction(() => document.getAnimations().length === 0)
const boxOf = async (locator: Locator) => (await locator.boundingBox())!
const clickWithoutScrolling = (locator: Locator) => locator.evaluate((element) => (element as HTMLElement).click())

const PAGES = {
  home: {
    url: /:\d+\/$/,
    title: 'Jahazel Sanchez, web developer',
    description: 'The personal site of Jahazel Sanchez, a web developer: work, and notes on what I learn.',
    heading: 'I’m Jahazel Sanchez, a web developer.',
  },
  glossary: {
    url: /:\d+\/glossary$/,
    title: 'Glossary, Jahazel Sanchez',
    description: 'Useful words, explained simply.',
    heading: 'Glossary',
  },
  word: {
    url: /:\d+\/glossary\/deterministic$/,
    title: 'Deterministic, Jahazel Sanchez',
    description: 'When the same input always gives the same result.',
    heading: 'Deterministic',
  },
} as const

async function expectPage(page: Page, name: keyof typeof PAGES) {
  const { url, title: tab, description, heading } = PAGES[name]
  await expect(page).toHaveURL(url)
  await expect(title(page)).toHaveText(heading)
  await expect(page).toHaveTitle(tab)
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', description)
}

test.describe('address', () => {
  for (const [path, name] of [
    ['/glossary', 'glossary'],
    ['/glossary/deterministic', 'word'],
  ] as const) {
    test(`a direct visit and a reload open ${path}, in the chosen mode`, async ({ page }) => {
      await page.addInitScript(() => localStorage.setItem('theme', 'light'))
      await page.goto(path)
      expect(await page.evaluate(() => document.getAnimations().length)).toBe(0)
      await expectPage(page, name)
      await page.reload()
      await expectPage(page, name)
      expect(await page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor)).toBe('rgb(252, 252, 252)')
      await page.goto(`${path}/`)
      await expect(title(page)).toHaveText(PAGES[name].heading)
    })

    test(`a share preview of ${path} reads the title and description without running the site`, async ({ request }) => {
      const html = await (await request.get(path)).text()
      expect(html).toContain(`<title>${PAGES[name].title}</title>`)
      expect(html).toContain(`<meta name="description" content="${PAGES[name].description}" />`)
    })
  }

  test('a word that does not exist opens the glossary', async ({ page }) => {
    await page.goto('/glossary/no-such-word')
    await expectPage(page, 'glossary')
    await wordLink(page).click()
    await expectPage(page, 'word')
  })

  test('the word page says exactly what the approved design says', async ({ page }) => {
    await page.goto('/glossary/deterministic')
    const words = await page.getByRole('article').evaluate((article) => {
      for (const extra of article.querySelectorAll('.sr-only')) extra.remove()
      return article.textContent
    })
    const copy = '[copy][copied]'
    expect(words).toBe(
      [
        'Deterministic',
        'When the same input always gives the same result.',
        'Same in, same out',
        'A calculator is deterministic. Type 2 + 2 and you get 4, today and next year.',
        'An AI model usually isn’t. Ask it the same question twice and you can get two different answers.',
        'Calculator',
        '2 + 2',
        '44444',
        'AI model',
        'Name my cat',
        'MisoOliveMisoPepperLuna',
        'Ask again',
        'Each one gets the same question every time.',
        'The same is not the same as correct',
        'A script with a bug gives the same wrong answer every time. That does make the bug easier to find, because you can repeat it.',
        'run 1',
        '10 + 20',
        '= −10',
        'run 2',
        '10 + 20',
        '= −10',
        'run 100',
        '10 + 20',
        '= −10',
        'Fix the bug',
        'It repeats perfectly either way.',
        'Why it matters with agents',
        'Say you want your code formatted before every commit. You can write that rule in AGENTS.md, but the agent has to read it and decide to follow it. Usually it does. Sometimes it doesn’t, and writing MANDATORY in capitals won’t change that.',
        'You can also put the rule in a commit hook, a script that runs by itself on every commit. The script doesn’t decide anything. It formats the code each time.',
        'commits',
        '10',
        'In AGENTS.md',
        'The model decides',
        '7 of 10',
        'In a script',
        'Code runs it',
        '10 of 10',
        'Same rule, two places. Only one of them misses.',
        'When to use it',
        'If you can write down the exact steps, use a script. Formatting code and checking a file size both work this way.',
        'If the step needs judgment, leave it to the agent. No script can tell you whether a paragraph is clear.',
        'Can you write exact steps for it?',
        'Yes: Script',
        'Is every image under 500 KB?',
        'Does the PR title fit the format?',
        'Add up today’s orders',
        'No: Agent',
        'Are the function names clear?',
        'Which bugs should delay the release?',
        'Write a friendly summary',
        'One question sorts every step.',
        'In a prompt',
        'Move the rule into code',
        'When the agent forgets to format',
        'Stop relying on the model to remember. A commit hook is a script that runs by itself on every commit.',
        'Make formatting deterministic. Take the rule out of AGENTS.md and put it in a commit hook.',
        copy,
        'Fix a flaky test',
        'When a test passes, then fails',
        'The code didn’t change, so something hidden did. Look for the clock or a live website, and hold it still.',
        'This test gives different results on the same code. Make it deterministic: find what changes between runs and use a fixed value instead.',
        copy,
        'Split the skill',
        'When a skill relies on the model',
        'Look for steps with exact instructions, such as checking a file size. The steps that need judgment stay with the model.',
        'Find the steps in this skill that could be deterministic. Move those into a script, and leave the rest as they are.',
        copy,
      ].join(''),
    )
  })

  test('Glossary and a word open in a new tab with a modifier key', async ({ page, context }) => {
    await page.goto('/')
    const first = context.waitForEvent('page')
    await glossaryLink(page).click({ modifiers: ['ControlOrMeta'] })
    const glossary = await first
    await expectPage(glossary, 'glossary')
    await expectPage(page, 'home')
    const second = context.waitForEvent('page')
    await wordLink(glossary).click({ modifiers: ['ControlOrMeta'] })
    await expectPage(await second, 'word')
    await expectPage(glossary, 'glossary')
  })
})

test.describe('going back', () => {
  // Small enough that every page scrolls.
  test.use({ viewport: { width: 390, height: 400 } })

  async function openWordFromHome(page: Page) {
    await page.goto('/')
    await scrollPage(page, 150)
    await clickWithoutScrolling(glossaryLink(page))
    await expectPage(page, 'glossary')
    await expect.poll(() => scrollTop(page)).toBe(0)
    await expect(title(page)).toBeFocused()
    await scrollPage(page, 60)
    await clickWithoutScrolling(wordLink(page))
    await expectPage(page, 'word')
    await expect.poll(() => scrollTop(page)).toBe(0)
    await expect(title(page)).toBeFocused()
    await scrollPage(page, 90)
  }

  for (const [way, goBack] of [
    ['the page’s Back button', (page: Page) => clickWithoutScrolling(back(page))],
    ['the browser’s Back button', (page: Page) => page.goBack()],
  ] as const) {
    test(`${way} returns to the same place, one level at a time, and Forward does too`, async ({ page }) => {
      await openWordFromHome(page)
      await goBack(page)
      await expectPage(page, 'glossary')
      await expect(wordLink(page)).toBeFocused()
      expect(await scrollTop(page)).toBe(60)
      await goBack(page)
      await expectPage(page, 'home')
      await expect(glossaryLink(page)).toBeFocused()
      expect(await scrollTop(page)).toBe(150)
      await page.goForward()
      await expectPage(page, 'glossary')
      expect(await scrollTop(page)).toBe(60)
      await page.goForward()
      await expectPage(page, 'word')
      expect(await scrollTop(page)).toBe(90)
    })
  }

  test('Home returns to the same place on the home page, and Forward still works', async ({ page }) => {
    await openWordFromHome(page)
    await clickWithoutScrolling(homeButton(page))
    await expectPage(page, 'home')
    await expect(glossaryLink(page)).toBeFocused()
    expect(await scrollTop(page)).toBe(150)
    await page.goForward()
    await expectPage(page, 'glossary')
    expect(await scrollTop(page)).toBe(60)
  })

  test('Back returns to the same place after a reload too', async ({ page }) => {
    await openWordFromHome(page)
    await page.reload()
    await expectPage(page, 'word')
    await clickWithoutScrolling(back(page))
    await expectPage(page, 'glossary')
    expect(await scrollTop(page)).toBe(60)
    await clickWithoutScrolling(back(page))
    await expectPage(page, 'home')
    expect(await scrollTop(page)).toBe(150)
  })

  test('a place that was left with Back or Forward survives a reload', async ({ page }) => {
    await openWordFromHome(page)
    await page.goBack()
    await expectPage(page, 'glossary')
    await page.goBack()
    await expectPage(page, 'home')
    await scrollPage(page, 250)
    await page.goForward()
    await expectPage(page, 'glossary')
    await page.reload()
    await clickWithoutScrolling(back(page))
    await expectPage(page, 'home')
    expect(await scrollTop(page)).toBe(250)
    await page.goForward()
    await expectPage(page, 'glossary')
    await page.goForward()
    await expectPage(page, 'word')
    expect(await scrollTop(page)).toBe(90)
  })

  test('after a direct visit, Back goes up one level, then another', async ({ page }) => {
    await page.goto('/glossary/deterministic')
    await back(page).click()
    await expectPage(page, 'glossary')
    await expect(wordLink(page)).toBeFocused()
    await back(page).click()
    await expectPage(page, 'home')
    await expect(glossaryLink(page)).toBeFocused()
    await page.goBack()
    await expectPage(page, 'glossary')
    await page.goBack()
    await expectPage(page, 'word')
  })

  test('after a direct visit, Home goes to the home page', async ({ page }) => {
    await page.goto('/glossary/deterministic')
    await homeButton(page).click()
    await expectPage(page, 'home')
    await expect(glossaryLink(page)).toBeFocused()
    await page.goBack()
    await expectPage(page, 'word')
  })

  test('the glossary opens at the tile of the word when it would be off the screen', async ({ page }) => {
    await page.goto('/tests/worst/')
    await glossaryLink(page).click()
    await wordLink(page).focus()
    await page.keyboard.press('Enter')
    await expect(title(page)).toHaveText('Deterministic')
    await page.evaluate(() => history.replaceState({ ...history.state, openedFromParent: undefined }, ''))
    await back(page).click()
    await expect(title(page)).toHaveText('Glossary')
    await expect(wordLink(page)).toBeFocused()
    await expect(wordLink(page)).toBeInViewport()
  })
})

test.describe('Home', () => {
  test('it shows only on a word page, and never moves the switch', async ({ page }) => {
    await page.goto('/')
    const place = await boxOf(theSwitch(page))
    const steps = [
      [drillmapLink, 0],
      [back, 0],
      [glossaryLink, 0],
      [wordLink, 1],
      [back, 0],
    ] as const
    await expect(homeButton(page)).toHaveCount(0)
    for (const [link, shown] of steps) {
      await link(page).click()
      await settled(page)
      await expect(homeButton(page)).toHaveCount(shown)
      expect(await boxOf(theSwitch(page))).toEqual(place)
    }
    await wordLink(page).click()
    await settled(page)
    const home = await boxOf(homeButton(page))
    expect(home.y).toBe(place.y)
    expect(home.x + home.width).toBeLessThan(place.x)
  })

  test('a long name never touches it, at rest and in the pill', async ({ page }) => {
    for (const [width, text] of [
      [320, '100%'],
      [390, '100%'],
      [390, '200%'],
      [768, '100%'],
      [1024, '100%'],
    ] as const) {
      await page.setViewportSize({ width, height: 600 })
      await page.goto('/tests/worst/')
      await page.addStyleTag({ content: `html { font-size: ${text} !important } article { min-height: 2000px }` })
      await glossaryLink(page).click()
      await page.getByRole('link', { name: /^Retrieval/ }).click()
      await expect(title(page)).toHaveText(/^Retrieval/)
      const corner = page.locator('[data-above-page]')
      for (const scroll of [0, 300]) {
        await scrollPage(page, scroll)
        await page.waitForTimeout(100)
        await settled(page)
        const pill = await boxOf(back(page))
        const buttons = width < 1024 ? await boxOf(corner) : await boxOf(homeButton(page))
        expect(pill.x + pill.width <= buttons.x || pill.y >= buttons.y + buttons.height, `${width}px, ${text}, ${scroll}`).toBe(true)
      }
    }
  })

  test('with 200% text on a phone, the whole name still fits', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/glossary/deterministic')
    await page.addStyleTag({ content: 'html { font-size: 200% !important }' })
    expect(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)).toBeGreaterThan(300)
    for (const scroll of [0, 300]) {
      await scrollPage(page, scroll)
      expect(await title(page).evaluate((name) => name.scrollWidth <= name.clientWidth)).toBe(true)
    }
  })
})

test.describe('page change', () => {
  const pseudos = (page: Page) =>
    page.evaluate(() => document.getAnimations().map((animation) => (animation.effect as KeyframeEffect).pseudoElement))
  const glidingNamePlace = (page: Page) =>
    page.evaluate(() => {
      const { e, f } = new DOMMatrix(getComputedStyle(document.documentElement, '::view-transition-group(project-title)').transform)
      return { x: e, y: f }
    })
  const pauseChanges = (page: Page, ms: number) =>
    page.evaluate((ms) => {
      const start = document.startViewTransition.bind(document)
      let count = 0
      document.startViewTransition = (change) => {
        const transition = start(change)
        void transition.ready.then(() => {
          for (const animation of document.getAnimations()) {
            animation.pause()
            animation.currentTime = ms
          }
          document.documentElement.dataset.paused = String(++count)
        })
        return transition
      }
    }, ms)
  const paused = (page: Page, count: number) => expect(page.locator(`html[data-paused="${count}"]`)).toBeAttached()

  test('the name glides, and the content rises on the way down only', async ({ page }) => {
    await page.goto('/')
    await settled(page)
    const rising = () =>
      page.evaluate(() =>
        document.getAnimations().some((animation) => (animation as CSSTransition).transitionProperty === 'translate' && !(animation.effect as KeyframeEffect).pseudoElement),
      )
    for (const [go, rises] of [
      [() => clickWithoutScrolling(glossaryLink(page)), true],
      [() => clickWithoutScrolling(wordLink(page)), true],
      [() => page.goBack(), false],
      [() => page.goBack(), false],
    ] as const) {
      await go()
      await expect.poll(() => pseudos(page)).toContain('::view-transition-group(project-title)')
      expect(await rising()).toBe(rises)
      await settled(page)
    }
    await expectPage(page, 'home')
  })

  test('a change that turns around continues from where the name is', async ({ page }) => {
    await page.goto('/')
    await settled(page)
    await pauseChanges(page, 300)
    await clickWithoutScrolling(glossaryLink(page))
    await paused(page, 1)
    const reached = await glidingNamePlace(page)
    await page.evaluate(() => {
      const start = document.startViewTransition
      document.startViewTransition = (change) => {
        const transition = start.call(document, change)
        void transition.ready.then(() => document.getAnimations().forEach((animation) => (animation.currentTime = 0)))
        return transition
      }
    })
    await clickWithoutScrolling(back(page))
    await paused(page, 2)
    const now = await glidingNamePlace(page)
    expect(Math.abs(now.x - reached.x)).toBeLessThan(1)
    expect(Math.abs(now.y - reached.y)).toBeLessThan(1)
  })

  test('a word that opens while Glossary still glides starts from its own tile, and Glossary stays where it is', async ({ page }) => {
    await page.goto('/')
    await settled(page)
    await pauseChanges(page, 300)
    await clickWithoutScrolling(glossaryLink(page))
    await paused(page, 1)
    const reached = await glidingNamePlace(page)
    const name = page.locator('[data-opens$="/deterministic"] [data-glide]')
    const tile = await boxOf(name)
    // The old title is gone from the page once the word opens, so its place is read at the moment the browser takes the picture.
    const held = await page.evaluate(() => {
      const old = document.querySelector('h1')!
      ;(document.querySelector('[data-opens$="/deterministic"] a') as HTMLElement).click()
      const { x, y } = old.getBoundingClientRect()
      return { x, y }
    })
    expect(Math.abs(held.x - reached.x)).toBeLessThan(1)
    expect(Math.abs(held.y - reached.y)).toBeLessThan(1)
    await paused(page, 2)
    const from = await page.evaluate(() => {
      const glide = document
        .getAnimations()
        .find((animation) => (animation.effect as KeyframeEffect).pseudoElement === '::view-transition-group(project-title)')!
      const { e, f } = new DOMMatrix((glide.effect as KeyframeEffect).getKeyframes()[0].transform as string)
      return { x: e, y: f }
    })
    expect(Math.abs(from.x - tile.x)).toBeLessThan(1)
    expect(Math.abs(from.y - tile.y)).toBeLessThan(1)
  })

  for (const [name, start, steps, end] of [
    ['open, open, back, back', '/', ['glossary', 'word', 'back', 'back'], 'home'],
    ['open, open, Home', '/', ['glossary', 'word', 'home'], 'home'],
    ['open, open, Home, forward, forward', '/', ['glossary', 'word', 'home', 'forward', 'forward'], 'word'],
    ['open, back, forward', '/', ['glossary', 'back', 'forward'], 'glossary'],
    ['up, up, back, back', '/glossary/deterministic', ['up', 'up', 'back', 'back'], 'word'],
  ] as const) {
    test(`changes that interrupt each other (${name}) end on the right page`, async ({ page }) => {
      const go = {
        glossary: () => clickWithoutScrolling(glossaryLink(page)),
        word: () => clickWithoutScrolling(wordLink(page)),
        home: () => clickWithoutScrolling(homeButton(page)),
        up: () => clickWithoutScrolling(back(page)),
        back: () => page.goBack(),
        forward: () => page.goForward(),
      }
      await page.goto(start)
      await settled(page)
      for (const step of steps) {
        await go[step]()
        await page.waitForTimeout(150)
        expect(await page.evaluate(() => document.getAnimations().length)).toBeGreaterThan(0)
      }
      await settled(page)
      await expectPage(page, end)
      await expect(page.locator('[data-page]')).toHaveCSS('opacity', '1')
      await expect(page.locator('[style*="view-transition-name"]')).toHaveCount(0)
    })
  }

  test('a browser without View Transitions changes the page with a fade', async ({ page }) => {
    await page.addInitScript(() => {
      delete (Document.prototype as Partial<Document>).startViewTransition
    })
    await page.goto('/')
    await settled(page)
    const fades = () =>
      page.evaluate(() =>
        document.getAnimations().some((animation) => {
          const { target } = animation.effect as KeyframeEffect
          return target?.matches('[data-page]') && (animation as CSSTransition).transitionProperty === 'opacity'
        }),
      )
    for (const [go, name] of [
      [() => clickWithoutScrolling(glossaryLink(page)), 'glossary'],
      [() => clickWithoutScrolling(wordLink(page)), 'word'],
      [() => clickWithoutScrolling(homeButton(page)), 'home'],
    ] as const) {
      await go()
      await expectPage(page, name)
      expect(await fades()).toBe(true)
    }
  })

  test('with reduced motion, the page changes at once', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await settled(page)
    for (const [go, name] of [
      [() => clickWithoutScrolling(glossaryLink(page)), 'glossary'],
      [() => clickWithoutScrolling(wordLink(page)), 'word'],
      [() => page.goBack(), 'glossary'],
    ] as const) {
      await go()
      await expectPage(page, name)
      expect(await page.evaluate(() => document.getAnimations().length)).toBe(0)
    }
  })

  test('a tile fades to 70% under the mouse', async ({ page }) => {
    await page.goto('/glossary')
    const picture = wordLink(page).locator('> span').first()
    await expect(picture).toHaveCSS('opacity', '1')
    await wordLink(page).hover()
    await expect(picture).toHaveCSS('opacity', '0.7')
  })
})

test.describe('layout', () => {
  const WORDS = ['Retrieval-augmented generation (RAG)', 'AX', '--dangerously-skip-permissions', 'Naïve RAG', 'Deterministic']

  for (const [width, text] of [
    [320, '100%'],
    [390, '100%'],
    [390, '200%'],
    [768, '100%'],
    [1440, '100%'],
    [2560, '100%'],
  ] as const) {
    test(`the worst words fit at ${width}px with ${text} text`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.setViewportSize({ width, height: 900 })
      await page.goto('/tests/worst/')
      await page.addStyleTag({ content: `html { font-size: ${text} !important }` })
      await glossaryLink(page).click()
      await expect(title(page)).toHaveText('Glossary')
      await expectNothingCut(page)
      for (const word of WORDS) {
        await page.locator('li').filter({ has: page.getByText(word, { exact: true }) }).getByRole('link').click()
        await expect(title(page)).toHaveText(word)
        await expectNothingCut(page)
        await back(page).click()
      }
    })

    test(`the real pages fit at ${width}px with ${text} text`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      for (const path of ['/glossary', '/glossary/deterministic']) {
        await page.goto(path)
        await page.addStyleTag({ content: `html { font-size: ${text} !important }` })
        await expectNothingCut(page)
      }
    })
  }

  test('the section lines show one line for each section of a word, and none for a word with one or no section', async ({ page }) => {
    const lines = page.locator('[data-lines] > span')
    await page.setViewportSize({ width: 1440, height: 400 })
    await page.goto('/glossary')
    await expect(lines).toHaveCount(0)
    await wordLink(page).click()
    await expect(lines).toHaveCount(5)
    await expect(lines.first()).toBeVisible()
    await page.goto('/tests/worst/')
    await glossaryLink(page).click()
    for (const word of ['AX', '--dangerously-skip-permissions']) {
      await page.locator('li').filter({ has: page.getByText(word, { exact: true }) }).getByRole('link').click()
      await expect(title(page)).toHaveText(word)
      await expect(lines).toHaveCount(0)
      await back(page).click()
    }
  })
})

test.describe('approved screenshots', () => {
  const heights = { desktop: 900, tablet: 1024, mobile: 844 }
  /** The comparison counts blocks of 12 px. One block is more than 1% of a part as small as a title. */
  const ALLOWED_SHARE_OF_PART = 0.02
  /** Each system draws dense text a little lighter or heavier. */
  const ALLOWED_SHARE_OF_TEXT = 0.05
  const walls = [
    { state: 'glossary', words: null },
    { state: 'glossary-empty', words: 'empty' },
    { state: 'glossary-many', words: 'many' },
    { state: 'worst-glossary', words: 'worst' },
  ] as const

  for (const scheme of ['dark', 'light'] as const) {
    for (const size of ['desktop', 'tablet', 'mobile'] as const) {
      for (const { state, words } of walls) {
        test(`${state} in ${scheme} mode at ${WIDTHS[size]}px matches the design`, async ({ browser }, info) => {
          const page = await openLike(browser, scheme, size, heights[size])
          await page.goto(words ? `/tests/worst/?words=${words}` : '/')
          await glossaryLink(page).click()
          await expect(title(page)).toHaveText('Glossary')
          await page.mouse.move(0, 0)
          await settled(page)
          const file = `glossary/${scheme}/${state}-${size}`
          const shot = info.outputPath(`${state}-${scheme}-${size}.png`)
          expect(await differs(page, file, shot)).toBeLessThan(ALLOWED_SHARE)
          if (state === 'worst-glossary')
            expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(designHeight(file, size))
          for (const part of [back(page), theSwitch(page)])
            expect(await differs(page, file, shot, { area: await boxOf(part) })).toBeLessThan(ALLOWED_SHARE_OF_PART)
          await page.context().close()
        })
      }

      for (const { state, height } of [
        { state: 'word', height: undefined },
        { state: 'word-asked', height: 900 },
        { state: 'word-scrolled', height: 900 },
      ]) {
        test(`${state} in ${scheme} mode at ${WIDTHS[size]}px matches the design`, async ({ browser }, info) => {
          const file = `deterministic/${scheme}/${state}-${size}`
          const page = await openLike(browser, scheme, size, height ?? designHeight(file, size))
          await page.goto('/glossary/deterministic')
          await expect(title(page)).toHaveText('Deterministic')
          if (state === 'word-asked') for (let press = 0; press < 3; press++) await page.getByRole('button', { name: 'Ask again' }).click()
          await page.mouse.move(0, 0)
          if (state === 'word-scrolled') {
            await scrollPage(page, 900)
            await expect(page.getByRole('button', { name: 'Back to top' })).toHaveCSS('opacity', '1')
          }
          await settled(page)
          const shot = info.outputPath(`${state}-${scheme}-${size}.png`)
          // Prompts use the computer's own monospace font, so their letters differ from the design.
          const prompts = await boxOf(page.locator('#prompts li').first())
          const abovePrompts = { x: 0, y: 0, width: WIDTHS[size], height: Math.min(prompts.y, height ?? Infinity) }
          expect(await differs(page, file, shot, { area: abovePrompts })).toBeLessThan(ALLOWED_SHARE)
          const parts = [back(page), theSwitch(page)]
          if (!height) {
            expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(designHeight(file, size))
            parts.push(...(await page.locator('figure').all()))
          }
          if (state === 'word-asked') parts.push(page.locator('figure').first())
          for (const part of parts) expect(await differs(page, file, shot, { area: await boxOf(part) })).toBeLessThan(ALLOWED_SHARE_OF_PART)
          if (!height)
            for (const text of await page.locator('#prompts li > :first-child').all())
              expect(await differs(page, file, shot, { area: await boxOf(text) })).toBeLessThan(ALLOWED_SHARE_OF_TEXT)
          await page.context().close()
        })
      }
    }
  }
})
