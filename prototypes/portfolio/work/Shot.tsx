import { useState, type CSSProperties } from 'react'
import type { Shot as ShotData } from '../content'

/** One picture on a card. The card has its full size before the picture loads, so the page never jumps. */
export function Shot({ shot }: { shot: ShotData }) {
  const [failed, setFailed] = useState(false)
  const { wide, phone } = shot.width ?? { wide: '84%', phone: '86%' }
  return (
    <figure>
      <div
        className={`grid aspect-square overflow-hidden rounded-2xl bg-raised sm:aspect-[1.4] ${
          shot.corner ? 'place-items-end' : 'place-items-center'
        }`}
        style={{ '--wide': wide, '--phone': phone } as CSSProperties}
      >
        {failed ? (
          <span className="place-self-center p-6 text-center text-balance">{shot.alt}</span>
        ) : (
          <picture className={`w-(--phone) sm:w-(--wide) ${shot.corner ? 'h-[70%] sm:h-auto' : ''}`}>
            <source media="(min-width: 640px)" srcSet={shot.wide} />
            <img
              src={shot.phone}
              alt={shot.alt}
              decoding="async"
              draggable={false}
              onError={() => setFailed(true)}
              className={shot.corner ? 'size-full object-cover object-left-top' : 'w-full rounded-lg'}
            />
          </picture>
        )}
      </div>
      <figcaption className="mt-3 text-quiet">{shot.caption}</figcaption>
    </figure>
  )
}
