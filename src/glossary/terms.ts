export type PictureName = 'commits' | 'rule' | 'steps' | 'bug'

export type Topic = {
  id: string
  title: string
  text: string
  picture?: PictureName
  caption?: string
  secondParagraph?: string
}

export type Prompt = {
  name: string
  when: string
  explanation: string
  text: string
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
  prompts: Prompt[]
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
        picture: 'commits',
        caption: 'Same rule, two places. Only one of them misses.',
      },
      {
        id: 'louder',
        title: 'Louder is not stronger',
        text: 'Writing MANDATORY in capitals won’t fix that: a louder sentence is still a sentence to interpret.',
        picture: 'rule',
        caption: 'Five commits for each version of the rule.',
        secondParagraph: 'Code has nothing to interpret. It runs the same steps whichever model you use.',
      },
      {
        id: 'when',
        title: 'When to ask for it',
        text: 'Not every step should be deterministic. If you can write exact steps, script it. If it needs judgment, leave it to the agent.',
        picture: 'steps',
        caption: 'One question sorts every step.',
      },
      {
        id: 'correct',
        title: 'Not the same as correct',
        text: 'A deterministic script with a bug gives the same wrong answer every time.',
        picture: 'bug',
        caption: 'It repeats perfectly either way.',
      },
    ],
    prompts: [
      {
        name: 'Move the rule into code',
        when: 'When the agent forgets to format',
        explanation: 'Stop relying on the model to remember. A commit hook is a script that runs by itself on every commit.',
        text: 'Make formatting deterministic. Take the rule out of AGENTS.md and put it in a commit hook.',
      },
      {
        name: 'Fix a flaky test',
        when: 'When a test passes, then fails',
        explanation: 'The code didn’t change, so something hidden did. Look for the clock or a live website, and hold it still.',
        text: 'This test gives different results on the same code. Make it deterministic: find what changes between runs and use a fixed value instead.',
      },
      {
        name: 'Split the skill',
        when: 'When a skill relies on the model',
        explanation: 'Look for steps with exact instructions, such as checking a file size. The steps that need judgment stay with the model.',
        text: 'Find the steps in this skill that could be deterministic. Move those into a script, and leave the rest as they are.',
      },
    ],
  },
]
