import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { seeded } from './random.js'
import { cloudTexture } from './textures.js'

// Low banks of fog that slide over the map
export default function Fog({ shot, count, height = 0.5, step = 0.16 }) {
  const planes = useRef([])
  const texture = useMemo(() => cloudTexture(), [])
  const banks = useMemo(() => {
    const random = seeded(9)
    return Array.from({ length: count }, (_, i) => ({
      x: (random() - 0.5) * 10, y: height + i * step, z: (random() - 0.5) * 6, size: 5 + random() * 3, speed: 0.08 + random() * 0.12, turn: random() * 6,
    }))
  }, [count, height, step])
  useFrame(({ clock }) => {
    planes.current.forEach((plane, i) => {
      const { x, speed } = banks[i]
      plane.visible = shot.current.fog > 0.01
      plane.position.x = ((((x + clock.elapsedTime * speed + 7) % 14) + 14) % 14) - 7
      // Invisible at both edges, so the jump back is never seen
      plane.material.opacity = shot.current.fog * 0.36 * Math.cos((plane.position.x / 14) * Math.PI)
    })
  })
  return banks.map(({ y, z, size, turn }, i) => (
    <mesh key={i} ref={(node) => void (planes.current[i] = node)} position={[0, y, z]} rotation={[-Math.PI / 2, 0, turn]}>
      <planeGeometry args={[size, size]} />
      <meshBasicMaterial map={texture} color="#8fa3b0" transparent depthWrite={false} fog={false} />
    </mesh>
  ))
}
