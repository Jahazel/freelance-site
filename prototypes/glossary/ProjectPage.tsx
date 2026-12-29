import type { ReactNode } from 'react'
import type { Project } from '../../src/content'
import { Shot } from '../../src/project/Shot'
import { SectionLines } from './SectionLines'

/** The site's ProjectPage. Its title and its section lines (one for each picture) are new, and its link has no arrow. */
export function ProjectPage({ project, title, rises }: { project: Project; title: ReactNode; rises: boolean }) {
  const ids = project.shots.map((_, index) => `shot-${index + 1}`)
  return (
    <article data-title className="@container relative">
      {ids.length > 1 && <SectionLines ids={ids} />}
      {title}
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
      <div
        className={`mt-group grid gap-y-section ${
          rises ? 'transition-transform delay-200 duration-1000 ease-rise starting:translate-y-[20svh] still:transition-none' : ''
        }`}
      >
        {project.shots.map((shot, index) => (
          <div key={index} id={ids[index]}>
            <Shot shot={shot} />
          </div>
        ))}
      </div>
    </article>
  )
}
