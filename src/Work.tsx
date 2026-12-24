import type { Project } from './content'
import { Section } from './Section'

export function Work({ projects }: { projects: Project[] }) {
  return (
    <Section id="work" title="Work">
      <ul className="grid gap-y-3.5">
        {projects.map((project) => (
          <li key={project.name} className="@container">
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 @min-[16rem]:flex-nowrap">
              <h3 className="min-w-0 font-semibold text-pretty wrap-anywhere">
                <a className="link" href={project.url} target="_blank" rel="noreferrer">
                  <span className="link-text">{project.name}</span>
                </a>
              </h3>
              <p className="shrink-0 whitespace-nowrap text-quiet">{project.date}</p>
            </div>
            <p className="mt-1 max-w-text text-pretty text-quiet">{project.short}</p>
          </li>
        ))}
      </ul>
    </Section>
  )
}
