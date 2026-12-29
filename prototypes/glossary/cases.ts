import { TERMS, type Term } from './terms'

/** Hard but believable content, to find what breaks. None of it is real glossary text. */
const WORST: Term[] = [
  {
    slug: 'rag',
    name: 'Retrieval-augmented generation (RAG)',
    meaning:
      'Before the model answers, it looks up facts in your own files and reads them first, so the answer comes from what you wrote and not only from what the model remembers from its training, which can be old or wrong.',
    topics: [
      {
        id: 'long',
        title: 'Why a model that already knows a lot still needs to look things up before it answers you',
        text: 'The setting is called experimental_dangerouslyAllowUnindexedRetrievalSources, and the full explanation lives at https://github.com/example-organization/retrieval-playground/blob/main/docs/architecture/decisions/0014-why-we-look-things-up-first.md.',
        figure: 'commits',
        caption: 'The same question, asked twenty times, with and without a rule that tells the model to read the project files before it writes the answer.',
        after: 'Code has nothing to interpret.',
      },
      { id: 'no-picture', title: 'No picture yet', text: 'Some words will have an explanation before they have a picture.' },
      { id: 'no-caption', title: 'No caption', text: 'A picture can stand without one.', figure: 'sort' },
    ],
    prompts: [
      {
        name: 'Make the agent read the architecture decisions before it touches the billing code',
        when: 'When the agent keeps suggesting a design that the team already tried, measured, and rejected last year',
        parts: [
          { say: 'Before you change anything, read every file in docs/architecture/decisions/ and https://github.com/example-organization/retrieval-playground/blob/main/docs/architecture/decisions/0014-why-we-look-things-up-first.md.', means: 'Give the model the facts first.' },
          { say: 'List the decisions that affect billing. For each one, quote the sentence that matters, say whether the code still follows it, and stop if two decisions disagree.', means: 'A quote is easy to check. A summary is not.' },
          { say: 'Then propose the smallest change that respects all of them. Do not add a dependency, do not rename a public function, and do not touch the tests until I say the plan is right.', means: 'Limits keep the change small enough to review.' },
          { say: 'If you are not sure, ask me one question at a time.', means: 'One question is easier to answer than ten.' },
        ],
      },
      { name: 'Ask', when: 'Any time', parts: [{ say: 'why?', means: 'It explains.' }] },
    ],
  },
  { slug: 'ax', name: 'AX', meaning: 'Agent experience.', topics: [], prompts: [{ name: 'Ask', when: 'Any time', parts: [{ say: 'why?', means: 'It explains.' }] }] },
  { slug: 'flag', name: '--dangerously-skip-permissions', meaning: 'The agent acts without asking first.', topics: [{ id: 'a', title: 'Only words', text: 'No picture and no prompt.' }], prompts: [] },
  { slug: 'nothing', name: 'Naïve RAG', meaning: 'A word saved for later.', topics: [], prompts: [] },
  ...TERMS,
]

const MANY: Term[] = Array.from({ length: 60 }, (_, i) => {
  const source = [...WORST, ...TERMS][i % (WORST.length + 1)]
  return { ...source, slug: `${source.slug}-${i}` }
})

export const DATA = { demo: 'Demo', worst: 'Worst case', empty: 'Empty', many: '60 words' } as const
export type Data = keyof typeof DATA

export const CASES: Record<Data, Term[]> = { demo: TERMS, worst: WORST, empty: [], many: MANY }
