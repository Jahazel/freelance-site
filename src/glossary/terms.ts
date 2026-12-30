export type Topic = {
  id: string
  title: string
  text: string
  secondParagraph?: string
}

export type Term = {
  /** The last part of the word's address. */
  slug: string
  name: string
  /** Shown on the wall, at the top of the word's page, and in a share preview. */
  meaning: string
  /** The picture on the wall: rows of checks (true) and crosses (false). Without one, the tile is an empty frame. */
  marks?: boolean[][]
  topics: Topic[]
}

export const GLOSSARY = { name: 'Glossary', short: 'Useful words, explained simply.' }

export const TERMS: Term[] = [
  {
    slug: 'deterministic',
    name: 'Deterministic',
    meaning: 'When the same input always gives the same result.',
    marks: [
      [true, true, false, true, false],
      [true, true, true, true, true],
    ],
    topics: [
      {
        id: 'promise',
        title: 'A rule is not a promise',
        text: 'A model reads a rule, then decides what to do with it. Usually it follows. Sometimes it doesn’t.',
      },
      {
        id: 'louder',
        title: 'Louder is not stronger',
        text: 'Writing MANDATORY in capitals won’t fix that: a louder sentence is still a sentence to interpret.',
        secondParagraph: 'Code has nothing to interpret. It runs the same steps whichever model you use.',
      },
      {
        id: 'when',
        title: 'When to ask for it',
        text: 'Not every step should be deterministic. If you can write exact steps, script it. If it needs judgment, leave it to the agent.',
      },
      {
        id: 'correct',
        title: 'Not the same as correct',
        text: 'A deterministic script with a bug gives the same wrong answer every time.',
      },
    ],
  },
]
