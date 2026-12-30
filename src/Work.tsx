import { useEffect } from 'react'
import { PageRow } from './PageRow'
import type { Page, Site } from './pages'
import { Section } from './Section'

type Props = { pages: Site['projects']; onOpen: (page: Page) => void }

export function Work({ pages, onOpen }: Props) {
  useEffect(() => {
    const phone = !matchMedia('(min-width: 640px)').matches
    for (const { project } of pages) {
      const [first] = project.shots
      if (first) new Image().src = phone ? first.phone : first.wide
    }
  }, [pages])

  return (
    <Section id="work" title="Work">
      <ul className="grid gap-y-label">
        {pages.map((page) => (
          <li key={page.path}>
            <PageRow
              href={page.path}
              onOpen={() => onOpen(page)}
              name={page.project.name}
              detail={
                <p data-glide="date" className="shrink-0 whitespace-nowrap text-quiet">
                  {page.project.date}
                </p>
              }
              short={page.project.short}
            />
          </li>
        ))}
      </ul>
    </Section>
  )
}
