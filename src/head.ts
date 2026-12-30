import { GLOSSARY, type Term } from './glossary/terms.ts'

export type Head = { title: string; description: string }

const inside = (name: string, description: string): Head => ({ title: `${name}, Jahazel Sanchez`, description })

export const HOME_HEAD: Head = {
  title: 'Jahazel Sanchez, web developer',
  description: 'The personal site of Jahazel Sanchez, a web developer: work, and notes on what I learn.',
}
export const GLOSSARY_HEAD = inside(GLOSSARY.name, GLOSSARY.short)
export const projectHead = ({ name, short }: { name: string; short: string }) => inside(name, short)
export const termHead = ({ name, meaning }: Term) => inside(name, meaning)
