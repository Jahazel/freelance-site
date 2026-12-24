import { useEffect } from 'react'
import type { Project } from '../content'
import { Section } from '../Section'
import { Row } from './Row'

type Props = { projects: Project[]; onOpen: (name: string) => void }

/** A dated list of text. Each project opens its own page. */
export function Work({ projects, onOpen }: Props) {
  // The first picture is ready before its page opens, so it never pops in.
  useEffect(() => {
    const phone = !matchMedia('(min-width: 640px)').matches
    for (const { shots } of projects) if (shots[0]) new Image().src = phone ? shots[0].phone : shots[0].wide
  }, [projects])

  return (
    <Section id="work" title="Work">
      <ul className="grid gap-y-3.5">
        {projects.map((project) => (
          <li key={project.name} data-project={project.name}>
            <Row date={project.date}>
              <h3 className="font-semibold">
                <a
                  className="link"
                  href={`#${encodeURIComponent(project.name)}`}
                  onClick={(event) => {
                    event.preventDefault()
                    onOpen(project.name)
                  }}
                >
                  <span className="link-text">{project.name}</span>
                </a>
              </h3>
            </Row>
            <p className="mt-1 max-w-text text-pretty text-quiet">{project.short}</p>
          </li>
        ))}
      </ul>
    </Section>
  )
}
