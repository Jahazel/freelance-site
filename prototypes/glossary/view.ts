import { CASES, DATA, type Data } from './cases'

export const PAGES = { home: 'Main page', glossary: 'Glossary', term: 'Word', project: 'DrillMap' } as const
export type Page = keyof typeof PAGES

export type View = { page: Page; data: Data; term: string; reducedMotion: boolean; light: boolean }

/** `view` changes the settings of the open page. `open` goes to another page. */
export type FrameMessage = { type: 'view'; view: View } | { type: 'open'; page: Page }
export type ScreenMessage = { type: 'theme' } | { type: 'page'; page: Page; term: string }

export function readView(): View {
  const params = new URLSearchParams(location.search)
  const page = params.get('page') ?? ''
  const data = params.get('data') ?? ''
  return {
    page: page in PAGES ? (page as Page) : 'home',
    data: data in DATA ? (data as Data) : 'demo',
    term: params.get('term') ?? '',
    reducedMotion: params.get('rm') === '1',
    light: params.get('theme') === 'light',
  }
}

/** The open word, or the first one when the data has no such word. */
export const termOf = ({ data, term }: View) => CASES[data].find(({ slug }) => slug === term) ?? CASES[data][0]

export function viewParams(view: View): Record<string, string> {
  return {
    page: view.page,
    data: view.data,
    term: view.term,
    rm: view.reducedMotion ? '1' : '0',
    theme: view.light ? 'light' : 'dark',
  }
}
