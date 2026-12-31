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
type Area = { x: number; y: number; width: number; height: number }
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
        'Clean up AGENTS.md',
        'When the rules file keeps growing',
        'The agent can miss a written rule. A check runs every time, so the rule no longer needs to be in the file.',
        'Audit every rule in AGENTS.md. If the code already shows it, delete it. If a script could check it, make it deterministic with a lint rule, a test, or a commit hook. Break the rule once to prove the check fails, then delete the text. Keep only the rules that need judgment. Finish with a table: rule, what you did, why.',
        copy,
        'Script the repeated work',
        'When the agent redoes the same steps',
        'Your past sessions show which steps never change. A script does them the same way each time, and the agent keeps the steps that need judgment.',
        'Go through my past agent sessions in this project and find the steps you repeat the same way each time. Rank them by how often they happen. Turn the top three into deterministic scripts. Run each script twice on the same real input and show me that the results match. Leave any step that needs judgment to the agent.',
        copy,
        'Hunt down flaky tests',
        'When a test passes, then fails',
        'The code didn’t change, so something hidden did. A retry only hides it. This asks for the cause, and for proof that it’s gone.',
        'Run the full test suite 10 times without changing any code. List every test that gave different results. For each one, find what changes between runs, such as the clock, the network, or the test order. Make the test deterministic by controlling that cause. Don’t add retries, longer waits, or skips. Then run the suite 10 more times and show me before and after.',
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

  const moveTo = (page: Page, ms: number) =>
    page.evaluate((ms) => {
      for (const animation of document.getAnimations()) {
        animation.pause()
        animation.currentTime = ms
      }
    }, ms)
  const opacities = (page: Page) =>
    page.evaluate(() => {
      let home = 1
      for (let part: Element | null = document.querySelector('[aria-label="Home"]'); part; part = part.parentElement)
        home *= Number(getComputedStyle(part).opacity)
      return {
        home,
        page: Number(getComputedStyle(document.querySelector('[data-page]')!).opacity),
        oldPage: Number(getComputedStyle(document.documentElement, '::view-transition-old(project-page)').opacity),
      }
    })
  const near = (a: number, b: number) => expect(Math.abs(a - b), `${a} and ${b}`).toBeLessThan(0.015)

  test('Home fades in with the new page, and out with the old one in 320 ms', async ({ page }) => {
    await page.goto('/glossary')
    await pauseChanges(page, 0)
    await clickWithoutScrolling(wordLink(page))
    await paused(page, 1)
    for (const [ms, atLeast, atMost] of [
      [0, 0, 0.01],
      [310, 0, 0.01],
      [400, 0.1, 0.9],
      [500, 0.1, 0.99],
      [769, 0.99, 1],
    ]) {
      await moveTo(page, ms)
      const now = await opacities(page)
      near(now.home, now.page)
      expect(now.home).toBeGreaterThanOrEqual(atLeast)
      expect(now.home).toBeLessThanOrEqual(atMost)
    }
    await page.evaluate(() => document.getAnimations().forEach((animation) => animation.finish()))
    await settled(page)
    await clickWithoutScrolling(back(page))
    await paused(page, 2)
    for (const ms of [0, 80, 160, 240, 319]) {
      await moveTo(page, ms)
      const now = await opacities(page)
      near(now.home, now.oldPage)
    }
    near((await opacities(page)).home, 0)
  })

  /** The brightest pixel, from 0 to 255. Styles can say that a part is visible while Chrome does not draw it. */
  const drawnBrightness = async (page: Page, area: Area) => {
    const png = (await page.screenshot({ clip: area })).toString('base64')
    return page.evaluate(async (png) => {
      const image = new Image()
      image.src = `data:image/png;base64,${png}`
      await image.decode()
      const context = new OffscreenCanvas(image.width, image.height).getContext('2d')!
      context.drawImage(image, 0, 0)
      return Math.max(...context.getImageData(0, 0, image.width, image.height).data.filter((_, at) => at % 4 === 0))
    }, png)
  }

  for (const width of [1440, 390]) {
    test(`Home is drawn during the whole page change at ${width}px`, async ({ page }) => {
      const PAPER = 14
      const ICON = 125
      await page.setViewportSize({ width, height: 700 })
      await page.goto('/glossary')
      await pauseChanges(page, 0)
      const drawn = async () => (await drawnBrightness(page, await boxOf(homeButton(page))) - PAPER) / (ICON - PAPER)
      await clickWithoutScrolling(wordLink(page))
      await paused(page, 1)
      for (const ms of [450, 550]) {
        await moveTo(page, ms)
        expect(Math.abs((await drawn()) - (await opacities(page)).home)).toBeLessThan(0.1)
      }
      await page.evaluate(() => document.getAnimations().forEach((animation) => animation.finish()))
      await settled(page)
      expect(await drawn()).toBeGreaterThan(0.95)
      await clickWithoutScrolling(back(page))
      await paused(page, 2)
      await moveTo(page, 80)
      const { home } = await opacities(page)
      expect(home).toBeGreaterThan(0.3)
      expect(Math.abs((await drawn()) - home)).toBeLessThan(0.1)
    })
  }

  test('on a phone, the background of Home and the switch is drawn while a word closes', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 400 })
    await page.goto('/glossary')
    await scrollPage(page, 60)
    await clickWithoutScrolling(wordLink(page))
    await settled(page)
    await scrollPage(page, 90)
    await page.waitForTimeout(100)
    await settled(page)
    const { x, y, height } = await boxOf(page.locator('[data-above-page]'))
    const besideHome = { x: x + 6, y: y + height / 2 - 2, width: 3, height: 4 }
    const PILL = 22
    expect(await drawnBrightness(page, besideHome)).toBe(PILL)
    await pauseChanges(page, 0)
    await clickWithoutScrolling(back(page))
    await paused(page, 1)
    expect(await drawnBrightness(page, besideHome)).toBe(PILL)
  })

  test('Home turns around from where it is, each time, and stays with its page', async ({ page }) => {
    await page.goto('/glossary')
    await pauseChanges(page, 0)
    await clickWithoutScrolling(wordLink(page))
    await paused(page, 1)
    await moveTo(page, 420)
    const opened = await opacities(page)
    expect(opened.home).toBeGreaterThan(0.2)
    expect(opened.home).toBeLessThan(0.8)

    await clickWithoutScrolling(back(page))
    await paused(page, 2)
    for (const ms of [0, 100, 200, 319]) {
      await moveTo(page, ms)
      const now = await opacities(page)
      near(now.home, opened.home * now.oldPage)
    }

    await moveTo(page, 100)
    const closed = await opacities(page)
    await page.goForward()
    await paused(page, 3)
    await moveTo(page, 0)
    near((await opacities(page)).home, closed.home)
    for (const ms of [0, 100, 200, 300, 449]) {
      await moveTo(page, ms)
      const now = await opacities(page)
      near(now.home, now.page)
    }
  })

  test('Home takes a click while it is still invisible', async ({ page }) => {
    await page.goto('/glossary')
    await pauseChanges(page, 0)
    await clickWithoutScrolling(wordLink(page))
    await paused(page, 1)
    expect((await opacities(page)).home).toBeLessThan(0.01)
    const { x, y, width, height } = await boxOf(homeButton(page))
    await page.mouse.click(x + width / 2, y + height / 2)
    await expectPage(page, 'home')
  })

  test('below 1024 px, the background of Home and the switch changes its width with Home', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 400 })
    await page.goto('/glossary')
    const width = async () => (await boxOf(page.locator('[data-above-page]'))).width
    const narrow = await width()
    await pauseChanges(page, 0)
    await clickWithoutScrolling(wordLink(page))
    await paused(page, 1)
    await moveTo(page, 310)
    expect(await width()).toBe(narrow)
    await moveTo(page, 769)
    const wide = await width()
    const home = await boxOf(homeButton(page))
    const background = await boxOf(page.locator('[data-above-page]'))
    expect(background.x).toBeLessThan(home.x)
    await moveTo(page, 500)
    const reached = await width()
    expect(reached).toBeGreaterThan(narrow + 2)
    expect(reached).toBeLessThan(wide - 2)

    await clickWithoutScrolling(back(page))
    await paused(page, 2)
    await moveTo(page, 0)
    expect(Math.abs((await width()) - reached)).toBeLessThan(0.5)
    await moveTo(page, 160)
    expect(await width()).toBeGreaterThan(narrow + 1)
    expect(await width()).toBeLessThan(reached - 1)
    await moveTo(page, 319)
    expect(Math.abs((await width()) - narrow)).toBeLessThan(0.5)
  })

  test('with reduced motion, Home appears and leaves at once', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/glossary')
    await clickWithoutScrolling(wordLink(page))
    expect((await opacities(page)).home).toBe(1)
    await clickWithoutScrolling(back(page))
    expect((await opacities(page)).home).toBe(0)
  })
})

test.describe('the picture of Deterministic', () => {
  const [CHECK, CROSS] = ['1', '0']
  const RESULTS = ['11010', '10111', '01101', '11100']
  const SAME = '11111'
  const picture = (page: Page) => wordLink(page).locator('> span').first()
  const rows = async (page: Page) => {
    const marks = await picture(page).locator('svg').evaluateAll(
      (drawings, [CHECK, CROSS]) =>
        drawings.map((drawing) => {
          const [dot, cross, check] = [...drawing.children].map((part) => Number(getComputedStyle(part).opacity))
          if (dot === 0 && cross === 0 && check === 1) return CHECK
          return dot === 0 && cross === 1 && check === 0 ? CROSS : 'stuck'
        }),
      [CHECK, CROSS],
    )
    return [marks.slice(0, 5).join(''), marks.slice(5).join('')]
  }
  const pointAway = (page: Page) => page.mouse.move(0, 0)

  test('each time the mouse comes over the word, the top row shows its next result and keeps it', async ({ page }) => {
    await page.goto('/glossary')
    expect(await rows(page)).toEqual([RESULTS[0], SAME])
    for (const result of [...RESULTS.slice(1), RESULTS[0]]) {
      await wordLink(page).hover()
      await expect.poll(() => rows(page)).toEqual([result, SAME])
      await pointAway(page)
      await settled(page)
      expect(await rows(page)).toEqual([result, SAME])
    }
  })

  test('the new result comes one mark after another, from the left', async ({ page }) => {
    await page.goto('/glossary')
    await page.evaluate(() => {
      const hold = () => {
        const running = document.getAnimations()
        if (!running.length) return requestAnimationFrame(hold)
        for (const animation of running) {
          animation.pause()
          animation.currentTime = 200
        }
        document.documentElement.dataset.held = ''
      }
      document.addEventListener('pointerover', hold, { once: true })
    })
    await wordLink(page).hover()
    await expect(page.locator('html[data-held]')).toBeAttached()
    const newMarks = await picture(page).locator('svg').evaluateAll((drawings) =>
      drawings.map((drawing) => {
        const [, cross, check] = [...drawing.children].map((part) => Number(getComputedStyle(part).opacity))
        return { cross, check }
      }),
    )
    const [second, third, last] = [newMarks[1].cross, newMarks[2].check, newMarks[4].check]
    expect(second).toBeGreaterThan(third)
    expect(third).toBeGreaterThan(last)
    expect(last).toBe(0)
  })

  test('moving the mouse in and out quickly leaves no mark stuck', async ({ page }) => {
    await page.goto('/glossary')
    const { x, y, width, height } = await boxOf(picture(page))
    for (let visit = 0; visit < 7; visit++) {
      await page.mouse.move(x + width / 2, y + height / 2)
      await page.waitForTimeout(40)
      await pointAway(page)
    }
    await settled(page)
    expect(await rows(page)).toEqual([RESULTS[7 % 4], SAME])
  })

  test('the picture fades to 70% on a press, not under the mouse', async ({ page }) => {
    await page.goto('/glossary')
    await wordLink(page).hover()
    await expect.poll(() => rows(page)).toEqual([RESULTS[1], SAME])
    await settled(page)
    await expect(picture(page)).toHaveCSS('opacity', '1')
    await page.mouse.down()
    await expect(picture(page)).toHaveCSS('opacity', '0.7')
  })

  test('with reduced motion, the marks change at once', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/glossary')
    await wordLink(page).hover()
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0)
    expect(await rows(page)).toEqual([RESULTS[1], SAME])
  })

  test.describe('on a touch screen', () => {
    test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } })

    test('a tap opens the word and does not run the picture', async ({ page }) => {
      await page.goto('/glossary')
      const keepOpen = (event: Event) => {
        event.preventDefault()
        event.stopImmediatePropagation()
      }
      await page.evaluate(`window.addEventListener('click', ${keepOpen}, { capture: true, once: true })`)
      await wordLink(page).tap()
      await settled(page)
      expect(await rows(page)).toEqual([RESULTS[0], SAME])
      await wordLink(page).tap()
      await expectPage(page, 'word')
    })
  })

  test('a word without a picture keeps an empty frame', async ({ page }) => {
    await page.goto('/tests/worst/')
    await glossaryLink(page).click()
    const empty = page.getByRole('link', { name: /^AX/ }).locator('> span').first()
    await expect(empty).toBeEmpty()
    await expect(empty).toHaveCSS('border-style', 'dashed')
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
    test(`the hover on Deterministic in ${scheme} mode matches the design`, async ({ browser }, info) => {
      const page = await openLike(browser, scheme, 'desktop', heights.desktop)
      await page.goto('/glossary')
      await wordLink(page).hover()
      await page.waitForFunction(() => document.getAnimations().length > 0)
      await settled(page)
      const file = `deterministic/${scheme}/glossary-hover-desktop`
      const shot = info.outputPath(`glossary-hover-${scheme}.png`)
      expect(await differs(page, file, shot)).toBeLessThan(ALLOWED_SHARE)
      const picture = wordLink(page).locator('> span').first()
      expect(await differs(page, file, shot, { area: await boxOf(picture) })).toBeLessThan(ALLOWED_SHARE_OF_PART)
      await page.context().close()
    })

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

      for (const { state, folder, height } of [
        { state: 'word', folder: 'prompt-width', height: undefined },
        { state: 'worst-word', folder: 'prompt-width', height: undefined },
        { state: 'word-asked', folder: 'deterministic', height: 900 },
        { state: 'word-scrolled', folder: 'deterministic', height: 900 },
      ]) {
        test(`${state} in ${scheme} mode at ${WIDTHS[size]}px matches the design`, async ({ browser }, info) => {
          const file = `${folder}/${scheme}/${state}-${size}`
          const page = await openLike(browser, scheme, size, height ?? designHeight(file, size))
          if (state === 'worst-word') {
            await page.goto('/tests/worst/')
            await glossaryLink(page).click()
            await page.getByRole('link', { name: /^Retrieval-augmented/ }).click()
            await expect(title(page)).toHaveText('Retrieval-augmented generation (RAG)')
          } else {
            await page.goto('/glossary/deterministic')
            await expect(title(page)).toHaveText('Deterministic')
          }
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
          const scrollbarWidensPromptsInPicture = size === 'tablet'
          const comparesPrompts = !height && !scrollbarWidensPromptsInPicture
          if (comparesPrompts) {
            // The monospace font of each system moves the baseline of a prompt by up to 1 px more or less.
            const onePixelEach = await page.locator('#prompts li').count()
            const mine = await page.evaluate(() => document.documentElement.offsetHeight)
            expect(Math.abs(mine - designHeight(file, size))).toBeLessThanOrEqual(onePixelEach)
          }
          if (!height) {
            parts.push(...(await page.locator('figure').all()))
          }
          if (state === 'word-asked') parts.push(page.locator('figure').first())
          for (const part of parts) expect(await differs(page, file, shot, { area: await boxOf(part) })).toBeLessThan(ALLOWED_SHARE_OF_PART)
          if (comparesPrompts) {
            const explanations = await page.locator('#prompts li > :first-child').all()
            const notMovedByPromptsAbove = size === 'mobile' ? explanations.slice(0, 1) : explanations
            for (const text of notMovedByPromptsAbove)
              expect(await differs(page, file, shot, { area: await boxOf(text) })).toBeLessThan(ALLOWED_SHARE_OF_TEXT)
          }
          await page.context().close()
        })
      }
    }
  }
})
