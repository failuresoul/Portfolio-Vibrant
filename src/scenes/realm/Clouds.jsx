import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { cloudTexture } from '../textures.js'
import { smooth } from './terrain.js'

const COUNT = 12

// Clouds on the raven's path. They part shortly before the raven gets there.
export default function Clouds({ journey, warming }) {
  const sprites = useRef([])
  const texture = useMemo(() => cloudTexture(), [])

  useFrame(() => {
    const trip = journey.current
    sprites.current.forEach((sprite, i) => {
      sprite.visible = trip ? trip.t < 1 : warming.current
      if (!trip || trip.t >= 1) return
      const { at, side, t } = trip.flight.clouds[i]
      const parted = smooth(t - 0.3, t, trip.t)
      sprite.position.copy(at).addScaledVector(side, 0.2 + parted * 1.5)
      sprite.position.y += 0.1 + (i % 3) * 0.14
      sprite.material.opacity = 0.55 * smooth(0, 0.12, trip.t) * (1 - smooth(t - 0.04, t + 0.12, trip.t))
    })
  })

  return Array.from({ length: COUNT }, (_, i) => (
    <sprite key={i} ref={(node) => void (sprites.current[i] = node)} visible={false} scale={[1.9, 1.2, 1]}>
      <spriteMaterial map={texture} color="#c3cfd8" transparent opacity={0} depthWrite={false} rotation={i} />
    </sprite>
  ))
}
