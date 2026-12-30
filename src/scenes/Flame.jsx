import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { AdditiveBlending } from 'three'

const flicker = (time, seed) => 0.86 + 0.09 * Math.sin(time * 11 + seed) + 0.05 * Math.sin(time * 23.7 + seed * 3)

// A flame with its light and glow. `shot.current[level]` is its strength, from 0 to 1.
export default function Flame({ position, size, texture, glow, level, power, seed, shot }) {
  const light = useRef(null)
  const flame = useRef(null)
  const halo = useRef(null)
  useFrame(({ clock }) => {
    const strength = shot.current[level] * flicker(clock.elapsedTime, seed)
    light.current.intensity = strength * power * (1 - shot.current.dark * 0.75)
    flame.current.scale.set(size * 0.42 * Math.min(1, strength + 0.1), size * strength, 1)
    flame.current.visible = strength > 0.02
    halo.current.material.opacity = strength * 0.32
  })
  return (
    <group position={position}>
      <pointLight ref={light} color="#ff9a45" distance={14} decay={1.6} position={[0, size * 0.5, 0]} />
      <sprite ref={flame} center={[0.5, 0.18]}>
        <spriteMaterial map={texture} blending={AdditiveBlending} depthWrite={false} transparent />
      </sprite>
      <sprite ref={halo} scale={size * 6} position={[0, size * 0.3, 0]}>
        <spriteMaterial map={glow} color="#ff8a30" blending={AdditiveBlending} depthTest={false} depthWrite={false} transparent />
      </sprite>
    </group>
  )
}
