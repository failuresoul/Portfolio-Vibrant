import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { BufferAttribute, BufferGeometry, DoubleSide } from 'three'

// A bent wing: from the shoulder to the wrist, then back to the tip
function wingGeometry() {
  const points = [0, 0, -0.05, 0, 0, 0.06, 0.13, 0.02, -0.07, 0.13, 0.02, -0.07, 0, 0, 0.06, 0.14, 0.01, 0.05, 0.13, 0.02, -0.07, 0.14, 0.01, 0.05, 0.3, -0.01, 0.06]
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(Float32Array.from(points), 3))
  geometry.computeVertexNormals()
  return geometry
}

export default function Raven({ journey, warming }) {
  const bird = useRef(null)
  const wings = useRef([])
  const wing = useMemo(() => wingGeometry(), [])

  useFrame(({ clock }) => {
    const trip = journey.current
    bird.current.visible = Boolean(trip) || warming.current
    if (!trip) return
    const { raven, heading } = trip.now
    bird.current.position.copy(raven)
    bird.current.lookAt(raven.x - heading.x, raven.y - heading.y * 0.6, raven.z - heading.z)
    // Strong strokes, short glides, and folded wings after landing
    const time = clock.elapsedTime
    const stroke = trip.t < 1 ? Math.sin(time * 15) * (0.35 + 0.35 * Math.sin(time * 2.2) ** 2) + 0.12 : -1.1
    wings.current.forEach((node, i) => node.rotation.set(0, 0, i ? -stroke : stroke))
  })

  return (
    <group ref={bird} visible={false}>
      <mesh rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.8]}>
        <coneGeometry args={[0.05, 0.26, 7]} />
        <meshStandardMaterial color="#1b1d24" emissive="#0b0d13" flatShading />
      </mesh>
      <mesh position={[0, 0.02, -0.15]}>
        <icosahedronGeometry args={[0.045, 1]} />
        <meshStandardMaterial color="#1b1d24" emissive="#0b0d13" flatShading />
      </mesh>
      <mesh position={[0, 0.012, -0.21]} rotation={[-Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.014, 0.06, 5]} />
        <meshStandardMaterial color="#5b5a58" />
      </mesh>
      {[1, -1].map((side, i) => (
        <group key={side} ref={(node) => void (wings.current[i] = node)}>
          <mesh geometry={wing} scale={[side, 1, 1]} position={[0, 0.02, -0.04]}>
            <meshStandardMaterial color="#16181e" emissive="#0b0d13" side={DoubleSide} flatShading />
          </mesh>
        </group>
      ))}
    </group>
  )
}
