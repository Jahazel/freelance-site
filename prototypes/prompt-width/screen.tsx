import { createRoot } from 'react-dom/client'
import { ACTIVITY } from '../../src/activity/weeks'
import { App } from '../../src/App'
import { CONTENT } from '../../src/content'
import { TERMS } from '../../src/glossary/terms'
import { chosenTerms } from '../../tests/worst/terms'
import './screen.css'

const BASE = '/prototypes/prompt-width/screen/'
const isWorst = new URLSearchParams(location.search).get('data') === 'worst'
const terms = isWorst ? chosenTerms() : TERMS

history.replaceState(null, '', `${BASE}glossary/${terms[0].slug}`)
createRoot(document.getElementById('root')!).render(<App base={BASE} content={{ ...CONTENT, terms }} weeks={ACTIVITY} />)
window.addEventListener('load', () =>
  requestAnimationFrame(() => document.getElementById('prompts')?.scrollIntoView({ behavior: 'instant' })),
)
