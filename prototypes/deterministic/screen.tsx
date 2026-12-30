import { createRoot } from 'react-dom/client'
import { ACTIVITY } from '../../src/activity/weeks'
import { CONTENT } from '../../src/content'
import { App } from './App'
import { WITH_EXAMPLES } from './samples'
import './screen.css'

const BASE = '/prototypes/deterministic/screen/'
const params = new URLSearchParams(location.search)

/** The toolbar can ask for reduced motion, so the page then answers every question about it with yes. */
function reduceMotion() {
  const ask = window.matchMedia.bind(window)
  window.matchMedia = (query) => ask(query.includes('prefers-reduced-motion: reduce') ? 'all' : query)
  const change = (rules: CSSRuleList) => {
    for (const rule of rules) {
      if (rule instanceof CSSMediaRule && rule.media.mediaText.includes('prefers-reduced-motion'))
        rule.media.mediaText = rule.media.mediaText.includes('no-preference') ? 'not all' : 'all'
      if ('cssRules' in rule) change(rule.cssRules as CSSRuleList)
    }
  }
  for (const sheet of document.styleSheets) change(sheet.cssRules)
}
if (params.get('rm') === '1') reduceMotion()

history.replaceState(null, '', BASE + (params.get('page') ?? 'glossary'))
const tell = () => window.parent.postMessage({ page: location.pathname.slice(BASE.length) }, location.origin)
new MutationObserver(tell).observe(document.querySelector('title')!, { childList: true })

const terms = params.get('words') === 'launch' ? CONTENT.terms : WITH_EXAMPLES

createRoot(document.getElementById('root')!).render(<App base={BASE} content={{ ...CONTENT, terms }} weeks={ACTIVITY} />)
