import { createRoot } from 'react-dom/client'
import { ACTIVITY } from '../../src/activity/weeks'
import { App } from '../../src/App'
import { CONTENT, type Project, type Shot } from '../../src/content'
import '../../src/index.css'
import { chosenTerms } from './terms'

const last = ACTIVITY.at(-1)?.at(-1)?.date
const quiet = ACTIVITY.map((week) =>
  week.map((day) => ({ ...day, count: day.date === last ? 1 : 0, level: day.date === last ? 1 : 0 })),
)

const broken = 'data:image/png;base64,AAAA'
const missing = (alt: string, caption: string): Shot => ({ wide: broken, phone: broken, alt, caption })
const placeholder = (name: string, slug: string): Project => ({
  name,
  slug,
  url: 'https://example.com',
  date: 'Month 2026',
  short: 'One line about what it is.',
  story: ['One sentence about what it is.', 'One sentence about who it is for.'],
  shots: [],
})
const drillmap = CONTENT.projects[0]

createRoot(document.getElementById('root')!).render(
  <App
    base="/tests/worst/"
    content={{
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
          slug: 'long',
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
        { ...placeholder('Bo', 'bo'), story: ['Test.'], shots: [missing('One picture', 'One picture')] },
        { ...placeholder('Đặng Phở & Bánh Mì 王秀英', 'pho'), story: ['Test project with no pictures yet.'] },
      ],
      terms: chosenTerms(),
    }}
    weeks={quiet}
  />,
)
