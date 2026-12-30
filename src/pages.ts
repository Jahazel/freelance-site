import type { Content, Project } from './content'
import type { Term } from './glossary/terms'
import { GLOSSARY_HEAD, HOME_HEAD, projectHead, termHead, type Head } from './head'

export type Page = { path: string; head: Head } & (
  | { kind: 'home'; parent?: undefined }
  | { kind: 'project'; parent: Page; project: Project }
  | { kind: 'glossary'; parent: Page }
  | { kind: 'word'; parent: Page; term: Term }
)

export type Site = {
  home: Page
  glossary: Page
  projects: (Page & { kind: 'project' })[]
  words: (Page & { kind: 'word' })[]
}

export function siteOf({ projects, terms }: Content, base: string): Site {
  const home: Page = { kind: 'home', path: base, head: HOME_HEAD }
  const glossary: Page = { kind: 'glossary', path: `${base}glossary`, head: GLOSSARY_HEAD, parent: home }
  return {
    home,
    glossary,
    projects: projects.map((project) => ({
      kind: 'project',
      path: `${base}${project.slug}`,
      head: projectHead(project),
      parent: home,
      project,
    })),
    words: terms.map((term) => ({
      kind: 'word',
      path: `${glossary.path}/${term.slug}`,
      head: termHead(term),
      parent: glossary,
      term,
    })),
  }
}

/** An address for a word that does not exist opens the glossary. Any other unknown address opens the home page. */
export function pageAt({ home, glossary, projects, words }: Site, address: string): Page {
  // Vite's server keeps a final slash or `.html`. Vercel redirects both.
  const path = address.replace(/(\.html|\/)$/, '')
  const known = [glossary, ...projects, ...words].find((page) => page.path === path)
  return known ?? (path.startsWith(`${glossary.path}/`) ? glossary : home)
}

export function childToward(from: Page, to: Page): Page | undefined {
  for (let step: Page | undefined = to; step; step = step.parent) if (step.parent === from) return step
}
