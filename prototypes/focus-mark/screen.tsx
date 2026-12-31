import { createRoot } from 'react-dom/client'
import { ACTIVITY } from '../../src/activity/weeks'
import { App } from '../../src/App'
import { CONTENT } from '../../src/content'
import { chosenTerms } from '../../tests/worst/terms'
import './screen.css'

const BASE = '/prototypes/focus-mark/screen/'
const isWorst = new URLSearchParams(location.search).get('data') === 'worst'
const worst = {
  ...CONTENT,
  email: 'jahazel.sanchez@jahazelsanchezwebdevelopment.example.com',
  projects: CONTENT.projects.map((project) => ({
    ...project,
    name: 'Test project with a long name that needs more than one line on a phone',
  })),
  terms: chosenTerms(),
}

history.replaceState(null, '', BASE)
createRoot(document.getElementById('root')!).render(
  <App base={BASE} content={isWorst ? worst : CONTENT} weeks={ACTIVITY} />,
)
window.addEventListener('load', () =>
  requestAnimationFrame(() => {
    window.focus()
    document.querySelector<HTMLElement>('header a')?.focus({ preventScroll: true })
  }),
)
