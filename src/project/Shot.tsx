import { useState } from 'react'
import type { Shot as ShotData } from '../content'

export function Shot({ id, shot }: { id?: string; shot: ShotData }) {
  const [failed, setFailed] = useState(false)
  return (
    <figure id={id}>
      <div className="grid aspect-square place-items-center overflow-hidden rounded-2xl bg-raised sm:aspect-[1.4]">
        {failed ? (
          <span className="place-self-center p-6 text-center text-balance">{shot.alt}</span>
        ) : (
          <picture className="w-[86%] sm:w-[84%]">
            <source media="(min-width: 640px)" srcSet={shot.wide} />
            <img
              src={shot.phone}
              alt={shot.alt}
              decoding="async"
              draggable={false}
              onError={() => setFailed(true)}
              className="w-full rounded-lg"
            />
          </picture>
        )}
      </div>
      <figcaption className="mt-label text-quiet">{shot.caption}</figcaption>
    </figure>
  )
}
