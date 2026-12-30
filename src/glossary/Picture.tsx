import type { ComponentType } from 'react'
import { Answers } from './pictures/Answers'
import { Bug } from './pictures/Bug'
import { Commits } from './pictures/Commits'
import { Steps } from './pictures/Steps'
import type { PictureName } from './terms'

const PICTURES: Record<PictureName, ComponentType> = { answers: Answers, bug: Bug, commits: Commits, steps: Steps }

export function Picture({ name, caption }: { name: PictureName; caption?: string }) {
  const Drawing = PICTURES[name]
  return (
    <figure className="mt-part">
      <div className="@container grid grid-cols-[minmax(0,1fr)] place-items-center rounded-xl border border-dashed border-ring/80 p-inset">
        <Drawing />
      </div>
      {caption && <figcaption className="mt-label text-center text-pretty text-quiet">{caption}</figcaption>}
    </figure>
  )
}
