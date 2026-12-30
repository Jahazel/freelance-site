import { GLOSSARY } from './glossary/terms'
import { PageRow } from './PageRow'
import { Section } from './Section'

type Props = { count: number; href: string; onOpen: () => void }

export function Notes({ count, href, onOpen }: Props) {
  return (
    <Section id="notes" title="Notes">
      <PageRow
        href={href}
        onOpen={onOpen}
        name={GLOSSARY.name}
        detail={
          <p className="shrink-0 whitespace-nowrap text-quiet">
            {count} {count === 1 ? 'word' : 'words'}
          </p>
        }
        short={GLOSSARY.short}
      />
    </Section>
  )
}
