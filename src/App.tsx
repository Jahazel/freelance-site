import { Activity } from './activity/Activity'
import type { Week } from './activity/weeks'
import { Contact } from './Contact'
import type { Content } from './content'
import { Intro } from './Intro'
import { useTheme } from './theme/useTheme'
import { Work } from './Work'

export function App({ content, weeks }: { content: Content; weeks: Week[] }) {
  const { theme, toggle } = useTheme()
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  return (
    <div className="overflow-x-clip">
      <main className="mx-auto max-w-[868px] px-[max(1.5rem,env(safe-area-inset-left),env(safe-area-inset-right))] pt-16 pb-24 text-sm leading-[calc(22/14)] tracking-[-0.005em] sm:pt-28">
        <div className="enter">
          <Intro profiles={content.profiles} theme={theme} toggle={toggle} />
          <Work projects={content.projects} />
          <Activity weeks={weeks} fills={!still} theme={theme} />
          <Contact email={content.email} />
        </div>
      </main>
    </div>
  )
}
