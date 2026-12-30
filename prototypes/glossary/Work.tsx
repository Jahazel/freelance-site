import { useEffect, type MouseEvent } from 'react'
import type { Project } from '../../src/content'
import { Section } from '../../src/Section'

const isPlainClick = (event: MouseEvent) =>
  event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey

type Props = { projects: Project[]; pathOf: (project: Project) => string; onOpen: (project: Project) => void }

export function Work({ projects, pathOf, onOpen }: Props) {
  useEffect(() => {
    const phone = !matchMedia('(min-width: 640px)').matches
    for (const { shots } of projects) if (shots[0]) new Image().src = phone ? shots[0].phone : shots[0].wide
  }, [projects])

  return (
    <Section id="work" title="Work">
      <ul className="grid gap-y-label">
        {projects.map((project) => (
          <li key={project.slug} data-project={project.name} className="@container">
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 @min-[16rem]:flex-nowrap">
              <h3 data-glide="title" className="min-w-0 font-semibold text-pretty wrap-anywhere">
                <a
                  className="link"
                  href={pathOf(project)}
                  onClick={(event) => {
                    if (!isPlainClick(event)) return
                    event.preventDefault()
                    onOpen(project)
                  }}
                >
                  <span className="link-text">{project.name}</span>
                </a>
              </h3>
              <p data-glide="date" className="shrink-0 whitespace-nowrap text-quiet">
                {project.date}
              </p>
            </div>
            <p className="mt-tight max-w-text text-pretty text-quiet">{project.short}</p>
          </li>
        ))}
      </ul>
    </Section>
  )
}
