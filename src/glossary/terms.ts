export type PictureName = 'answers' | 'bug' | 'commits' | 'steps'

export type Topic = {
  id: string
  title: string
  paragraphs: string[]
  picture?: PictureName
  caption?: string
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
        id: 'same',
        title: 'Same in, same out',
        paragraphs: [
          'A calculator is deterministic. Type 2 + 2 and you get 4, today and next year.',
          'An AI model usually isn’t. Ask it the same question twice and you can get two different answers.',
        ],
        picture: 'answers',
        caption: 'Each one gets the same question every time.',
      },
      {
        id: 'correct',
        title: 'The same is not the same as correct',
        paragraphs: [
          'A script with a bug gives the same wrong answer every time. That does make the bug easier to find, because you can repeat it.',
        ],
        picture: 'bug',
        caption: 'It repeats perfectly either way.',
      },
      {
        id: 'agents',
        title: 'Why it matters with agents',
        paragraphs: [
          'Say you want your code formatted before every commit. You can write that rule in AGENTS.md, but the agent has to read it and decide to follow it. Usually it does. Sometimes it doesn’t, and writing MANDATORY in capitals won’t change that.',
          'You can also put the rule in a commit hook, a script that runs by itself on every commit. The script doesn’t decide anything. It formats the code each time.',
        ],
        picture: 'commits',
        caption: 'Same rule, two places. Only one of them misses.',
      },
      {
        id: 'when',
        title: 'When to use it',
        paragraphs: [
          'If you can write down the exact steps, use a script. Formatting code and checking a file size both work this way.',
          'If the step needs judgment, leave it to the agent. No script can tell you whether a paragraph is clear.',
        ],
        picture: 'steps',
        caption: 'One question sorts every step.',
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
