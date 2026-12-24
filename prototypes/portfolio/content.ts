import goal from './images/goal.png'
import today from './images/today.png'
import week from './images/week.png'
import weekPhone from './images/week-phone.png'
import type { Data } from './view'

export type Shot = {
  wide: string
  phone: string
  alt: string
  caption: string
  /** How much of the card the picture fills, on a computer and on a phone. */
  width?: { wide: string; phone: string }
  /** The picture runs off the bottom right corner of the card instead of sitting in the middle. */
  corner?: boolean
}
export type Project = {
  name: string
  url: string
  /** Month and year the work started. */
  date: string
  short: string
  story: string[]
  shots: Shot[]
}
export type Profile = { site: 'X (Twitter)' | 'GitHub' | 'LinkedIn'; url: string }
export type Content = { email: string; profiles: Profile[]; projects: Project[] }

const brokenPicture = 'data:image/png;base64,AAAA'
const missing = (alt: string, caption: string): Shot => ({ wide: brokenPicture, phone: brokenPicture, alt, caption })

// The close-ups are cards cut from the same screenshot.
const drillmap: Project = {
  name: 'DrillMap',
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
}

const placeholder = (name: string): Project => ({
  name,
  url: 'https://example.com',
  date: 'Month 2026',
  short: 'One line about what it is.',
  story: ['One sentence about what it is.', 'One sentence about who it is for.'],
  shots: [missing('First picture', 'What the first picture shows'), missing('Second picture', 'What the second picture shows')],
})

const demo: Content = {
  email: 'hello@example.com',
  profiles: [
    { site: 'X (Twitter)', url: 'https://x.com/jahazel16' },
    { site: 'GitHub', url: 'https://github.com/Jahazel' },
    { site: 'LinkedIn', url: 'https://www.linkedin.com/in/jahazel-sanchez-6b402a201/' },
  ],
  projects: [drillmap],
}

export const CONTENT: Record<Data, Content> = {
  demo,
  more: { ...demo, projects: [drillmap, placeholder('Second project'), placeholder('Third project')] },
  worst: {
    email: 'jahazel.sanchez@jahazelsanchezwebdevelopment.example.com',
    profiles: [
      { site: 'X (Twitter)', url: 'https://x.com/' },
      { site: 'LinkedIn', url: 'https://www.linkedin.com/' },
    ],
    projects: [
      {
        ...drillmap,
        story: [
          ...drillmap.story.slice(0, 2),
          'This test sentence is much longer than planned, so the paragraph runs to four or five lines on a computer and to many more on a small phone. Nothing should overlap or be cut off.',
        ],
      },
      {
        name: 'Test project with a long name that needs more than one line on a phone',
        url: 'https://example.com',
        date: 'September 2026',
        short:
          'A line that is much longer than planned, so it must wrap on a phone and also on a wider screen without touching the date.',
        story: Array.from({ length: 8 }, (_, index) => `Test sentence number ${index + 1}, with some more words.`),
        shots: Array.from({ length: 8 }, (_, index) =>
          missing(
            'Home page of the test project, with its opening hours and phone number',
            `Test caption ${index + 1} that is longer than planned and wraps on a phone`,
          ),
        ),
      },
      {
        ...placeholder('Bo'),
        story: ['Test.'],
        shots: [missing('One picture', 'One picture')],
      },
      { ...placeholder('Đặng Phở & Bánh Mì 王秀英'), story: ['Test project with no pictures yet.'], shots: [] },
    ],
  },
}
