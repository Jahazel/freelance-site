export type PictureName = 'answers' | 'bug' | 'commits' | 'steps'
export type WallPictureName = 'runs'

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
  wallPicture?: WallPictureName
  topics: Topic[]
  prompts: Prompt[]
}

export const GLOSSARY = { name: 'Glossary', short: 'Useful words, explained simply.' }

export const TERMS: Term[] = [
  {
    slug: 'deterministic',
    name: 'Deterministic',
    meaning: 'When the same input always gives the same result.',
    wallPicture: 'runs',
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
        name: 'Clean up AGENTS.md',
        when: 'When the rules file keeps growing',
        explanation: 'The agent can miss a written rule. A check runs every time, so the rule no longer needs to be in the file.',
        text: 'Audit every rule in AGENTS.md. If the code already shows it, delete it. If a script could check it, make it deterministic with a lint rule, a test, or a commit hook. Break the rule once to prove the check fails, then delete the text. Keep only the rules that need judgment. Finish with a table: rule, what you did, why.',
      },
      {
        name: 'Script the repeated work',
        when: 'When the agent redoes the same steps',
        explanation: 'Your past sessions show which steps never change. A script does them the same way each time, and the agent keeps the steps that need judgment.',
        text: 'Go through my past agent sessions in this project and find the steps you repeat the same way each time. Rank them by how often they happen. Turn the top three into deterministic scripts. Run each script twice on the same real input and show me that the results match. Leave any step that needs judgment to the agent.',
      },
      {
        name: 'Hunt down flaky tests',
        when: 'When a test passes, then fails',
        explanation: 'The code didn’t change, so something hidden did. A retry only hides it. This asks for the cause, and for proof that it’s gone.',
        text: 'Run the full test suite 10 times without changing any code. List every test that gave different results. For each one, find what changes between runs, such as the clock, the network, or the test order. Make the test deterministic by controlling that cause. Don’t add retries, longer waits, or skips. Then run the suite 10 more times and show me before and after.',
      },
    ],
  },
]
