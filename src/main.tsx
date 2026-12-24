import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ACTIVITY } from './activity/weeks'
import { App } from './App'
import { CONTENT } from './content'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App content={CONTENT} weeks={ACTIVITY} />
  </StrictMode>,
)
