import { TERMS, type Term } from '../../src/glossary/terms'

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
        secondParagraph: 'Code has nothing to interpret.',
      },
      { id: 'no-picture', title: 'No picture yet', text: 'Some words will have an explanation before they have a picture.' },
      { id: 'no-caption', title: 'No caption', text: 'A picture can stand without one.' },
    ],
  },
  { slug: 'ax', name: 'AX', meaning: 'Agent experience.', topics: [] },
  {
    slug: 'flag',
    name: '--dangerously-skip-permissions',
    meaning: 'The agent acts without asking first.',
    topics: [{ id: 'a', title: 'Only words', text: 'No picture and no prompt.' }],
  },
  { slug: 'nothing', name: 'Naïve RAG', meaning: 'A word saved for later.', topics: [] },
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
