import { readFileSync } from 'node:fs'
import { expect, type Browser, type Page } from '@playwright/test'

export type Size = 'desktop' | 'tablet' | 'mobile'
export const WIDTHS = { desktop: 1440, tablet: 768, mobile: 390 } as const
const BLOCK = 12
export const ALLOWED_SHARE = 0.01

const pngWidth = (png: Buffer) => png.readUInt32BE(16)
const pngHeight = (png: Buffer) => png.readUInt32BE(20)

const design = (file: string) => readFileSync(new URL(`../docs/design/glossary/${file}.png`, import.meta.url))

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

export const designHeight = (file: string, size: Size) => {
  const png = design(file)
  return (pngHeight(png) * WIDTHS[size]) / pngWidth(png)
}

type Area = { x: number; y: number; width: number; height: number }
type Band = { y: number; height: number }

export async function differs(page: Page, file: string, path: string, { area, without }: { area?: Area; without?: Band } = {}) {
  const mine = await page.screenshot({ path })
  const scale = await page.evaluate(() => devicePixelRatio)
  const region = area && { x: area.x * scale, y: area.y * scale, width: area.width * scale, height: area.height * scale }
  const band = { y: (without?.y ?? 0) * scale, height: (without?.height ?? 0) * scale }
  return page.evaluate(
    async ([a, b, block, region, band]) => {
      const load = async (data: string, { y, height }: { y: number; height: number }) => {
        const image = new Image()
        image.src = `data:image/png;base64,${data}`
        await image.decode()
        const canvas = new OffscreenCanvas(image.width, image.height - height)
        const context = canvas.getContext('2d')!
        const below = canvas.height - y
        if (y > 0) context.drawImage(image, 0, 0, image.width, y, 0, 0, image.width, y)
        context.drawImage(image, 0, y + height, image.width, below, 0, y, image.width, below)
        return canvas
      }
      const [first, second] = [await load(a, band), await load(b, { y: 0, height: 0 })]
      if (first.width !== second.width) return 1
      const { x, y, width: wide, height: tall } = region ?? {
        x: 0,
        y: 0,
        width: first.width,
        height: Math.min(first.height, second.height),
      }
      const [width, height] = [Math.round(wide / block), Math.round(tall / block)]
      const pixels = (picture: OffscreenCanvas) => {
        // Cut first and shrink after, because the size of the whole picture changes how the browser shrinks a part of it.
        const part = new OffscreenCanvas(Math.round(wide), Math.round(tall))
        part.getContext('2d')!.drawImage(picture, -Math.round(x), -Math.round(y))
        const context = new OffscreenCanvas(width, height).getContext('2d')!
        context.imageSmoothingQuality = 'high'
        context.drawImage(part, 0, 0, width, height)
        return context.getImageData(0, 0, width, height).data
      }
      const [design, shot] = [pixels(first), pixels(second)]
      const far = (at: number) => [0, 1, 2].reduce((sum, part) => sum + Math.abs(design[at + part] - shot[at + part]), 0) > 24
      let off = 0
      for (let at = 0; at < design.length; at += 4) if (far(at)) off++
      return off / (width * height)
    },
    [design(file).toString('base64'), mine.toString('base64'), BLOCK, region, band] as const,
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

