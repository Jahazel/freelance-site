import type { ComponentType } from 'react'
import type { WallPictureName } from './terms'
import { Runs } from './wall/Runs'

const PICTURES: Record<WallPictureName, ComponentType<{ mouseVisits: number }>> = { runs: Runs }

export function WallPicture({ name, mouseVisits }: { name: WallPictureName; mouseVisits: number }) {
  const Drawing = PICTURES[name]
  return <Drawing mouseVisits={mouseVisits} />
}
