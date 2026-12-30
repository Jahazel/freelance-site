import type { Project } from '../content'
import { SectionLines } from '../SectionLines'
import { Shot } from './Shot'
import { TitleBar } from './TitleBar'
import { ToTop } from './ToTop'

type Props = { project: Project; onBack: () => void }

export function ProjectPage({ project, onBack }: Props) {
  const ids = project.shots.map((_, index) => `picture-${index + 1}`)
  return (
    <>
      {ids.length > 1 && <SectionLines ids={ids} />}
      <article className="@container relative">
        <TitleBar title={project.name} onBack={onBack} />
        <p data-glide="date" className="absolute top-0 right-0 whitespace-nowrap text-quiet @max-3xs:static @max-3xs:mt-near">
          {project.date}
        </p>
        <p className="mt-label max-w-text text-pretty">{project.story.join(' ')}</p>
        <p className="mt-near">
          <a
            href={project.url}
            target="_blank"
            rel="noreferrer"
            className="link relative inline-block py-0 before:absolute before:-inset-x-3 before:-inset-y-[11px]"
          >
            <span className="link-text">Visit the site</span>
          </a>
        </p>
        <div className="mt-group grid gap-y-section transition-transform delay-200 duration-1000 ease-rise starting:translate-y-[20svh] still:transition-none">
          {project.shots.map((shot, index) => (
            <Shot key={index} id={ids[index]} shot={shot} />
          ))}
        </div>
      </article>
      <ToTop />
    </>
  )
}
