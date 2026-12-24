import type { Project } from '../content'
import { TitleLink } from '../TitleLink'
import { BackTitle } from './BackTitle'
import { Shot } from './Shot'

type Props = { project: Project; onBack: () => void }

/**
 * The story, then every picture in one column. The browser's own scrolling moves the page: nothing
 * snaps, and no script listens to the scroll.
 */
export function ProjectPage({ project, onBack }: Props) {
  return (
    <article className="@container relative">
      <BackTitle title={project.name} onBack={onBack} />
      <p data-glide="date" className="absolute top-0 right-0 whitespace-nowrap text-quiet @max-3xs:static @max-3xs:mt-2">
        {project.date}
      </p>
      <p className="mt-3 max-w-text text-pretty">{project.story.join(' ')}</p>
      <p className="mt-2">
        <TitleLink href={project.url}>Visit the site</TitleLink>
      </p>
      <div className="mt-10 grid gap-y-14 transition-transform delay-200 duration-1000 ease-rise starting:translate-y-[20svh] still:transition-none">
        {project.shots.map((shot, index) => (
          <Shot key={index} shot={shot} />
        ))}
      </div>
    </article>
  )
}
