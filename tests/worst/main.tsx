import { createRoot } from 'react-dom/client'
import { ACTIVITY } from '../../src/activity/weeks'
import { App } from '../../src/App'
import { CONTENT } from '../../src/content'
import '../../src/index.css'

const last = ACTIVITY.at(-1)?.at(-1)?.date
const quiet = ACTIVITY.map((week) =>
  week.map((day) => ({ ...day, count: day.date === last ? 1 : 0, level: day.date === last ? 1 : 0 })),
)

createRoot(document.getElementById('root')!).render(
  <App
    content={{
      email: 'jahazel.sanchez@jahazelsanchezwebdevelopment.example.com',
      profiles: [
        { site: 'X (Twitter)', url: 'https://x.com/' },
        { site: 'LinkedIn', url: 'https://www.linkedin.com/' },
      ],
      projects: [
        CONTENT.projects[0],
        {
          name: 'Test project with a long name that needs more than one line on a phone',
          url: 'https://example.com',
          date: 'September 2026',
          short:
            'A line that is much longer than planned, so it must wrap on a phone and also on a wider screen without touching the date.',
        },
        { name: 'Bo', url: 'https://example.com', date: 'Month 2026', short: 'One line about what it is.' },
        {
          name: 'Đặng Phở & Bánh Mì 王秀英',
          url: 'https://example.com',
          date: 'Month 2026',
          short: 'One line about what it is.',
        },
      ],
    }}
    weeks={quiet}
  />,
)
