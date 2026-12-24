export type Data = 'demo' | 'more' | 'worst'
export type View = { variant: number; reducedMotion: boolean; data: Data }

export type FrameMessage = { type: 'view'; view: View } | { type: 'replay' }
export type ScreenMessage = { type: 'key'; key: string }

export function readView(): View {
  const params = new URLSearchParams(location.search)
  return {
    variant: Math.max(0, Number(params.get('v') ?? 1) - 1) || 0,
    reducedMotion: params.get('rm') === '1',
    data: (['more', 'worst'] as const).find((data) => data === params.get('data')) ?? 'demo',
  }
}

export function viewParams(view: View): Record<string, string> {
  return { v: String(view.variant + 1), rm: view.reducedMotion ? '1' : '0', data: view.data }
}
