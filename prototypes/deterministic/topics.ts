import type { PictureName } from '../../src/glossary/terms'

export type Topic = { id: string; title: string; paragraphs: string[]; picture: PictureName | 'answers'; caption: string }

export const TOPICS: Topic[] = [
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
]
