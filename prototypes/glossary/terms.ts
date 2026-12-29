import type { FigureName } from './figures'

export type Topic = { id: string; title: string; text: string; figure?: FigureName; caption?: string; after?: string }

/** `when` is the problem that calls for the prompt. Each sentence of the prompt has its plain meaning. */
export type Prompt = {
  name: string
  when: string
  parts: { say: string; means: string }[]
}

export type Term = {
  slug: string
  name: string
  /** Shown on the wall and at the top of the page. */
  meaning: string
  /** The picture on the wall. Without one, the tile is an empty frame. */
  tile?: FigureName
  topics: Topic[]
  prompts: Prompt[]
}

// The ideas and examples come from the owner's "Determinism in software" lesson and the wiki.
// The writing follows aihero.dev/ai-coding-dictionary. The page follows shedsgns.me/radius.
export const TERMS: Term[] = [
  {
    slug: 'deterministic',
    name: 'Deterministic',
    meaning: 'When the same input always gives the same result.',
    tile: 'commits',
    topics: [
      {
        id: 'promise',
        title: 'A rule is not a promise',
        text: 'A model reads a rule, then decides what to do with it. Usually it follows. Sometimes it doesn’t.',
        figure: 'commits',
        caption: 'Same rule, two places. Only one of them misses.',
      },
      {
        id: 'louder',
        title: 'Louder is not stronger',
        text: 'Writing MANDATORY in capitals won’t fix that: a louder sentence is still a sentence to interpret.',
        figure: 'louder',
        caption: 'Five commits for each version of the rule.',
        after: 'Code has nothing to interpret. It runs the same steps whichever model you use.',
      },
      {
        id: 'when',
        title: 'When to ask for it',
        text: 'Not every step should be deterministic. If you can write exact steps, script it. If it needs judgment, leave it to the agent.',
        figure: 'sort',
        caption: 'One question sorts every step.',
      },
      {
        id: 'correct',
        title: 'Not the same as correct',
        text: 'A deterministic script with a bug gives the same wrong answer every time.',
        figure: 'correct',
        caption: 'It repeats perfectly either way.',
      },
    ],
    prompts: [
      {
        name: 'Move the rule into code',
        when: 'When the agent forgets to format',
        parts: [
          { say: 'Make formatting deterministic.', means: 'Stop relying on the model to remember.' },
          { say: 'Take the rule out of AGENTS.md and put it in a commit hook.', means: 'A commit hook is a script that runs by itself on every commit.' },
        ],
      },
      {
        name: 'Fix a flaky test',
        when: 'When a test passes, then fails',
        parts: [
          { say: 'This test gives different results on the same code.', means: 'The code didn’t change, so something hidden did.' },
          { say: 'Make it deterministic: find what changes between runs and use a fixed value instead.', means: 'Look for the clock or a live website, and hold it still.' },
        ],
      },
      {
        name: 'Split the skill',
        when: 'When a skill relies on the model',
        parts: [
          { say: 'Find the steps in this skill that could be deterministic.', means: 'Look for steps with exact instructions, such as checking a file size.' },
          { say: 'Move those into a script, and leave the rest as they are.', means: 'The steps that need judgment stay with the model.' },
        ],
      },
    ],
  },
]
