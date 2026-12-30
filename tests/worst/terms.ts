import { TERMS, type Prompt, type Term } from '../../src/glossary/terms'

const ASK: Prompt = { name: 'Ask', when: 'Any time', explanation: 'It explains.', text: 'why?' }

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
        paragraphs: [
          'The setting is called experimental_dangerouslyAllowUnindexedRetrievalSources, and the full explanation lives at https://github.com/example-organization/retrieval-playground/blob/main/docs/architecture/decisions/0014-why-we-look-things-up-first.md.',
          'Code has nothing to interpret.',
        ],
        picture: 'commits',
        caption:
          'The same question, asked twenty times, with and without a rule that tells the model to read the project files before it writes the answer.',
      },
      { id: 'no-picture', title: 'No picture yet', paragraphs: ['Some words will have an explanation before they have a picture.'] },
      { id: 'no-caption', title: 'No caption', paragraphs: ['A picture can stand without one.'], picture: 'steps' },
    ],
    prompts: [
      {
        name: 'Make the agent read the architecture decisions before it touches the billing code',
        when: 'When the agent keeps suggesting a design that the team already tried, measured, and rejected last year',
        explanation: 'Give the model the facts first. A quote is easy to check. A summary is not. Limits keep the change small enough to review. One question is easier to answer than ten.',
        text: 'Before you change anything, read every file in docs/architecture/decisions/ and https://github.com/example-organization/retrieval-playground/blob/main/docs/architecture/decisions/0014-why-we-look-things-up-first.md. List the decisions that affect billing. For each one, quote the sentence that matters, say whether the code still follows it, and stop if two decisions disagree. Then propose the smallest change that respects all of them. Do not add a dependency, do not rename a public function, and do not touch the tests until I say the plan is right. If you are not sure, ask me one question at a time.',
      },
      ASK,
    ],
  },
  { slug: 'ax', name: 'AX', meaning: 'Agent experience.', topics: [], prompts: [ASK] },
  {
    slug: 'flag',
    name: '--dangerously-skip-permissions',
    meaning: 'The agent acts without asking first.',
    topics: [{ id: 'a', title: 'Only words', paragraphs: ['No picture and no prompt.'] }],
    prompts: [],
  },
  { slug: 'nothing', name: 'Naïve RAG', meaning: 'A word saved for later.', topics: [], prompts: [] },
  ...TERMS,
]

const MANY = Array.from({ length: 60 }, (_, index) => {
  const source = [...WORST, ...TERMS][index % (WORST.length + 1)]
  return { ...source, slug: `${source.slug}-${index}` }
})

export function chosenTerms() {
  const words = new URLSearchParams(location.search).get('words')
  return words === 'empty' ? [] : words === 'many' ? MANY : WORST
}
