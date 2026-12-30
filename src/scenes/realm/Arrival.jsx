import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import Banner from './Banner.jsx'
import { LAND, placeOf, smooth, toWorld } from './terrain.js'

const GATED = ['forge', 'keep', 'wall']
const STONE = { color: '#7d766b', roughness: 0.9, flatShading: true }

// The welcome at the end of a flight, in the kingdom's color: castles open a gate, the other lands unfurl two banners.
// It rises out of the table while the raven comes down.
export default function Arrival({ kingdom, journey }) {
  const { icon, color } = kingdom
  const [x, z] = toWorld(...placeOf(kingdom))
  const gated = GATED.includes(icon)
  const group = useRef(null)
  const doors = useRef([])
  const state = useRef({ glow: 0, unfurl: 1 })

  useFrame(() => {
    const trip = journey.current
    if (!trip) return
    group.current.scale.set(1, Math.max(0.001, smooth(0.45, 0.8, trip.t)), 1)
    Object.assign(state.current, { glow: trip.push * 0.6, unfurl: gated ? 1 : Math.max(0.02, smooth(0, 0.7, trip.push)) })
    doors.current.forEach((door, i) => door?.rotation.set(0, (i ? 1 : -1) * trip.push * 1.9, 0))
  })

  return (
    <group ref={group} position={[x, LAND, z + 1]} scale={[1, 0.001, 1]}>
      {[-0.52, 0.52].map((side, i) => (
        <group key={side}>
          <group position={[side, gated ? 0.62 : 0, 0]} scale={gated ? 0.62 : 1.05}>
            <Banner color={color} icon={icon} seed={i * 2} state={state} />
          </group>
          {gated && (
            <>
              <mesh position={[side, 0.36, 0]}>
                <boxGeometry args={[0.16, 0.72, 0.18]} />
                <meshStandardMaterial {...STONE} />
              </mesh>
              <group ref={(node) => void (doors.current[i] = node)} position={[side * 0.85, 0.3, 0]}>
                <mesh position={[-side * 0.42, 0, 0]}>
                  <boxGeometry args={[0.43, 0.6, 0.04]} />
                  <meshStandardMaterial color="#5a3c22" roughness={0.8} />
                </mesh>
                {[-0.18, 0.18].map((y) => (
                  <mesh key={y} position={[-side * 0.42, y, 0]}>
                    <boxGeometry args={[0.44, 0.07, 0.055]} />
                    <meshStandardMaterial color={color} roughness={0.6} />
                  </mesh>
                ))}
              </group>
            </>
          )}
        </group>
      ))}
      {gated && (
        <mesh position={[0, 0.68, 0]}>
          <boxGeometry args={[1.2, 0.14, 0.2]} />
          <meshStandardMaterial {...STONE} />
        </mesh>
      )}
    </group>
  )
}
