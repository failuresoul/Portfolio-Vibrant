import { useTexture } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { MathUtils } from 'three'
import { seeded } from './random.js'
import { letterTexture } from './textures.js'

const WIDTH = 1.25
const LENGTH = 1.75
const SPLINTERS = 26
const { lerp, smoothstep } = MathUtils

// A rolled letter with a wax seal: the seal breaks, then the parchment unrolls
export default function Letter({ shot }) {
  const letter = useRef(null)
  const sheet = useRef(null)
  const rolls = useRef([])
  const halves = useRef([])
  const splinters = useRef([])
  const mark = useRef(null)
  const sigil = useTexture('/textures/sigil.svg')
  const parchment = useMemo(() => letterTexture(), [])
  const paths = useMemo(() => {
    const random = seeded(31)
    return Array.from({ length: SPLINTERS }, () => {
      const angle = random() * Math.PI * 2
      const force = 0.35 + random() * 0.8
      return { x: Math.cos(angle) * force, z: Math.sin(angle) * force, up: 0.9 + random() * 1.3, spin: random() * 14, size: 0.012 + random() * 0.022 }
    })
  }, [])

  useFrame(() => {
    const { unroll, crack, debris, letter: opacity } = shot.current
    letter.current.visible = opacity > 0.01
    if (!letter.current.visible) return
    letter.current.traverse(({ material }) => {
      if (material) material.opacity = opacity
    })

    const open = lerp(0.1, 1, unroll)
    sheet.current.scale.set(1, open, 1)
    const { map } = sheet.current.material
    map.repeat.set(1, open)
    map.offset.set(0, (1 - open) / 2)
    rolls.current.forEach((roll, i) => {
      const thick = lerp(1, 0.45, unroll)
      roll.position.set(0, 0.03 + 0.09 * thick, (i ? 1 : -1) * (open * LENGTH) / 2)
      roll.scale.set(thick, 1, thick)
    })
    mark.current.material.opacity = smoothstep(unroll, 0.45, 0.9) * opacity * 0.85

    halves.current.forEach((half, i) => {
      const side = i ? 1 : -1
      half.position.set(side * crack * 0.34, lerp(0.225, 0.07, crack * crack) + Math.sin(crack * Math.PI) * 0.12, crack * 0.05)
      half.rotation.set(0, side * crack * 0.5, -side * crack * 0.25)
    })
    splinters.current.forEach((splinter, i) => {
      const { x, z, up, spin } = paths[i]
      const height = 0.23 + up * debris - 2.4 * debris * debris
      splinter.visible = debris > 0 && height > 0.03
      splinter.position.set(x * debris, height, z * debris)
      splinter.rotation.set(spin * debris, spin * debris * 0.7, 0)
    })
  })

  return (
    <group ref={letter} rotation={[0, 0.06, 0]}>
      <mesh ref={sheet} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <planeGeometry args={[WIDTH, LENGTH]} />
        <meshStandardMaterial map={parchment} roughness={0.9} transparent />
      </mesh>
      <mesh ref={mark} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.035, 0]}>
        <planeGeometry args={[0.62, 0.62]} />
        <meshStandardMaterial map={sigil} transparent depthWrite={false} roughness={1} />
      </mesh>
      {[0, 1].map((i) => (
        <mesh key={i} ref={(node) => void (rolls.current[i] = node)} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.09, 0.09, WIDTH + 0.04, 20]} />
          <meshStandardMaterial color="#cdb988" roughness={0.9} transparent />
        </mesh>
      ))}
      {[0, 1].map((i) => (
        <group key={i} ref={(node) => void (halves.current[i] = node)}>
          <mesh>
            <cylinderGeometry args={[0.18, 0.2, 0.05, 28, 1, false, i ? 0 : Math.PI, Math.PI]} />
            <meshStandardMaterial color="#8d1c1c" roughness={0.32} transparent />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0255, 0]}>
            <circleGeometry args={[0.18, 28, i ? -Math.PI / 2 : Math.PI / 2, Math.PI]} />
            <meshStandardMaterial color="#a32622" roughness={0.32} transparent />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.028, 0]}>
            <circleGeometry args={[0.17, 28, i ? -Math.PI / 2 : Math.PI / 2, Math.PI]} />
            <meshStandardMaterial map={sigil} color="#b04a3a" transparent depthWrite={false} roughness={0.5} />
          </mesh>
        </group>
      ))}
      {paths.map(({ size }, i) => (
        <mesh key={i} ref={(node) => void (splinters.current[i] = node)}>
          <tetrahedronGeometry args={[size]} />
          <meshStandardMaterial color="#a32622" roughness={0.4} transparent />
        </mesh>
      ))}
    </group>
  )
}
