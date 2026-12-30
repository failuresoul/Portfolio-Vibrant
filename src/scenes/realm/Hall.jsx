import { useTexture } from '@react-three/drei'
import { useMemo } from 'react'
import Flame from '../Flame.jsx'
import { stoneTexture, woodTexture } from '../textures.js'
import { SIZE } from './terrain.js'

const PILLARS = [[-9.2, -7.4], [-3.4, -8.6], [3.4, -8.6], [9.2, -7.4]]
const TORCHES = [[-3.4, 2.7, -7.7], [3.4, 2.7, -7.7]]
const CANDLES = [[-5.75, 0.02, 2.9], [5.75, 0.02, 2.9]]
const FLOOR = -3.2

// The stone hall around the war table, lit by two torches and two candles
export default function Hall({ ambience, flame, glow, shadows }) {
  const sigil = useTexture('/textures/sigil.svg')
  const [wood, wall, floor] = useMemo(() => [woodTexture(), stoneTexture(5, 2.5), stoneTexture(6, 6)], [])
  const [w, d] = [SIZE.width, SIZE.depth]

  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, FLOOR, 0]}>
        <planeGeometry args={[34, 30]} />
        <meshStandardMaterial map={floor} roughness={0.95} />
      </mesh>
      <mesh position={[0, 2, -9.4]}>
        <planeGeometry args={[34, 11]} />
        <meshStandardMaterial map={wall} roughness={1} />
      </mesh>
      {PILLARS.map(([x, z]) => (
        <group key={x} position={[x, 0, z]}>
          <mesh position={[0, 2, 0]}>
            <cylinderGeometry args={[0.55, 0.62, 10.6, 10]} />
            <meshStandardMaterial color="#4b4742" roughness={1} flatShading />
          </mesh>
          <mesh position={[0, FLOOR + 0.3, 0]}>
            <boxGeometry args={[1.7, 0.6, 1.7]} />
            <meshStandardMaterial color="#3e3a36" roughness={1} />
          </mesh>
        </group>
      ))}
      {[-6.3, 0, 6.3].map((x) => (
        <group key={x} position={[x, 2.4, -9.25]}>
          <mesh>
            <planeGeometry args={[1.9, 4]} />
            <meshStandardMaterial color="#6d1a1a" roughness={1} />
          </mesh>
          <mesh position={[0, 0.4, 0.02]}>
            <planeGeometry args={[1.5, 1.5]} />
            <meshBasicMaterial map={sigil} color="#ffcf70" transparent opacity={0.55} depthWrite={false} />
          </mesh>
        </group>
      ))}

      {/* The table: a slab, a raised frame around the land, and four legs */}
      <mesh position={[0, -0.24, 0]} receiveShadow={shadows}>
        <boxGeometry args={[w + 2.6, 0.4, d + 2.2]} />
        <meshStandardMaterial map={wood} roughness={0.7} />
      </mesh>
      {[[0, d / 2 + 0.09, w + 0.36, 0.18], [0, -d / 2 - 0.09, w + 0.36, 0.18], [-w / 2 - 0.09, 0, 0.18, d], [w / 2 + 0.09, 0, 0.18, d]].map(([x, z, width, depth]) => (
        <mesh key={`${x},${z}`} position={[x, 0.05, z]} castShadow={shadows}>
          <boxGeometry args={[width, 0.22, depth]} />
          <meshStandardMaterial color="#4a2f1a" roughness={0.6} />
        </mesh>
      ))}
      {[-1, 1].flatMap((x) => [-1, 1].map((z) => (
        <mesh key={`${x}${z}`} position={[x * (w / 2 + 0.7), -1.8, z * (d / 2 + 0.5)]}>
          <boxGeometry args={[0.5, 2.8, 0.5]} />
          <meshStandardMaterial color="#2c1c10" roughness={0.9} />
        </mesh>
      )))}

      {TORCHES.map((position, i) => (
        <group key={i}>
          <mesh position={[position[0], position[1] - 0.45, position[2]]}>
            <cylinderGeometry args={[0.13, 0.06, 0.9, 8]} />
            <meshStandardMaterial color="#2b2d31" metalness={0.6} roughness={0.5} />
          </mesh>
          <Flame position={position} size={1.1} power={30} seed={i * 4 + 2} level="torches" texture={flame} glow={glow} shot={ambience} />
        </group>
      ))}
      {CANDLES.map((position, i) => (
        <group key={i} position={position}>
          <mesh position={[0, 0.22, 0]}>
            <cylinderGeometry args={[0.1, 0.12, 0.48, 14]} />
            <meshStandardMaterial color="#e9dcb8" emissive="#6b3510" emissiveIntensity={0.7} />
          </mesh>
          <Flame position={[0, 0.48, 0]} size={0.34} power={9} seed={i * 5 + 9} level="torches" texture={flame} glow={glow} shot={ambience} />
        </group>
      ))}
    </>
  )
}
