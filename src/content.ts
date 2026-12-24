import goal from './project/images/goal.png'
import today from './project/images/today.png'
import week from './project/images/week.png'
import weekPhone from './project/images/week-phone.png'

export type Shot = {
  wide: string
  phone: string
  alt: string
  caption: string
  width?: { wide: string; phone: string }
  corner?: boolean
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
export type Content = { email: string; profiles: Profile[]; projects: Project[] }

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
          wide: week,
          phone: weekPhone,
          alt: "DrillMap's plan for the week, with today's drills to check off",
          caption: 'The plan for the week',
        },
        {
          wide: today,
          phone: today,
          alt: "Today's drills, with 5 conditional reasoning questions up next",
          caption: 'The next drill',
          corner: true,
        },
        {
          wide: goal,
          phone: goal,
          alt: 'A line from a score of 150 now to a goal of 167, with 14 weeks to the April LSAT',
          caption: 'The way to the goal score',
          width: { wide: '54%', phone: '80%' },
        },
      ],
    },
  ],
}
