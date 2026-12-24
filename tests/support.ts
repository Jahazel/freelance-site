import { readFileSync } from 'node:fs'
import { expect, type Browser, type Page } from '@playwright/test'

export type Size = 'desktop' | 'tablet' | 'mobile'
export const WIDTHS = { desktop: 1440, tablet: 768, mobile: 390 } as const
const BLOCK = 12
export const ALLOWED = { desktop: 0.03, tablet: 0.045, mobile: 0.11 }

const pngWidth = (png: Buffer) => png.readUInt32BE(16)
const TEXT_LINE_PX = 22

const design = (file: string) => readFileSync(new URL(`../docs/design/portfolio/${file}.png`, import.meta.url))

export async function openLike(browser: Browser, scheme: 'dark' | 'light', size: Size, height: number) {
  const scale = pngWidth(design(`${scheme}/home-${size}`)) / WIDTHS[size]
  const context = await browser.newContext({
    viewport: { width: WIDTHS[size], height },
    deviceScaleFactor: scale,
    isMobile: size === 'mobile',
    hasTouch: size === 'mobile',
  })
  if (scheme === 'light') await context.addInitScript(() => localStorage.setItem('theme', 'light'))
  return context.newPage()
}

type Area = { x: number; y: number; width: number; height: number }

export async function differs(
  page: Page,
  file: string,
  path: string,
  { allowOneLineReflow = false, area }: { allowOneLineReflow?: boolean; area?: Area } = {},
) {
  const mine = await page.screenshot({ path })
  const scale = await page.evaluate(() => devicePixelRatio)
  const line = allowOneLineReflow ? Math.round(TEXT_LINE_PX * scale) : 0
  const region = area && { x: area.x * scale, y: area.y * scale, width: area.width * scale, height: area.height * scale }
  return page.evaluate(
    async ([a, b, block, line, region]) => {
      const load = async (data: string) => {
        const image = new Image()
        image.src = `data:image/png;base64,${data}`
        await image.decode()
        return image
      }
      const [first, second] = [await load(a), await load(b)]
      if (first.width !== second.width) return 1
      const { x, y, width: wide, height: tall } = region ?? {
        x: 0,
        y: 0,
        width: first.width,
        height: Math.min(first.height, second.height - line),
      }
      const [width, height] = [Math.round(wide / block), Math.round(tall / block)]
      const canvas = new OffscreenCanvas(width, height)
      const context = canvas.getContext('2d')!
      context.imageSmoothingQuality = 'high'
      const pixels = (image: HTMLImageElement, top: number) => {
        context.clearRect(0, 0, width, height)
        context.drawImage(image, x, y + top, wide, tall, 0, 0, width, height)
        return context.getImageData(0, 0, width, height).data
      }
      const design = pixels(first, 0)
      const shots = [...new Set([0, line])].map((top) => pixels(second, top))
      const far = (shot: Uint8ClampedArray, at: number) =>
        Math.abs(design[at] - shot[at]) + Math.abs(design[at + 1] - shot[at + 1]) + Math.abs(design[at + 2] - shot[at + 2]) > 24
      let off = 0
      for (let row = 0; row < height; row++) {
        const counts = shots.map((shot) => {
          let count = 0
          for (let column = 0; column < width; column++) if (far(shot, (row * width + column) * 4)) count++
          return count
        })
        off += Math.min(...counts)
      }
      return off / (width * height)
    },
    [design(file).toString('base64'), mine.toString('base64'), BLOCK, line, region] as const,
  )
}

export async function expectNothingCut(page: Page) {
  const problems = await page.evaluate(() => {
    const width = document.documentElement.clientWidth
    const found: string[] = []
    if (document.documentElement.scrollWidth > width) found.push(`page scrolls to ${document.documentElement.scrollWidth}px`)
    for (const element of document.querySelectorAll<HTMLElement>('main *')) {
      const box = element.getBoundingClientRect()
      if (box.width === 0 || element.closest('[aria-hidden="true"], canvas, .sr-only')) continue
      if (box.left < 0 || box.right > width + 0.5) found.push(`${element.tagName} "${element.textContent?.slice(0, 30)}"`)
      const style = getComputedStyle(element)
      if (element.scrollWidth > element.clientWidth + 1 && style.overflowX !== 'visible' && style.textOverflow !== 'ellipsis')
        found.push(`${element.tagName} is cut off`)
    }
    return found
  })
  expect(problems).toEqual([])
}

