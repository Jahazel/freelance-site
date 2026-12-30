import { TERMS, type Term } from './glossary/terms'
import home from './project/images/home.png'
import homePhone from './project/images/home-phone.png'
import check from './project/images/check.png'
import checkPhone from './project/images/check-phone.png'
import week from './project/images/week.png'
import weekPhone from './project/images/week-phone.png'
import progress from './project/images/progress.png'
import progressPhone from './project/images/progress-phone.png'

export type Shot = {
  wide: string
  phone: string
  alt: string
  caption: string
}
export type Project = {
  name: string
  slug: string
  url: string
  date: string
  short: string
  story: string[]
  shots: Shot[]
}
export type Profile = { site: 'X (Twitter)' | 'GitHub' | 'LinkedIn'; url: string }
export type Content = { email: string; profiles: Profile[]; projects: Project[]; terms: Term[] }

export const CONTENT: Content = {
  email: 'jahazelsanchez1@gmail.com',
  profiles: [
    { site: 'X (Twitter)', url: 'https://x.com/jahazel16' },
    { site: 'GitHub', url: 'https://github.com/Jahazel' },
    { site: 'LinkedIn', url: 'https://www.linkedin.com/in/jahazel-sanchez-6b402a201/' },
  ],
  projects: [
    {
      name: 'DrillMap',
      slug: 'drillmap',
      url: 'https://drillmap.xyz',
      date: 'August 2026',
      short: 'A study app for the LSAT, the law school entrance exam.',
      story: [
        'A study app for the LSAT, the law school entrance exam.',
        'Students add their practice results, and it plans their next week around what they miss most.',
        'I designed and built it.',
      ],
      shots: [
        {
          wide: home,
          phone: homePhone,
          alt: "DrillMap's home page, with the headline: Your practice results, turned into next week's plan",
          caption: 'The home page',
        },
        {
          wide: check,
          phone: checkPhone,
          alt: 'The practice results DrillMap read from a screenshot, ready for the student to check',
          caption: 'Checking the practice results',
        },
        {
          wide: week,
          phone: weekPhone,
          alt: "DrillMap's plan for the week, with today's drills to check off",
          caption: 'The plan for the week',
        },
        {
          wide: progress,
          phone: progressPhone,
          alt: 'Past weeks, each with a bar that shows how many drills were done',
          caption: 'Past weeks',
        },
      ],
    },
  ],
  terms: TERMS,
}
