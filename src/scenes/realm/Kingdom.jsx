import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { AdditiveBlending, MathUtils } from 'three'
import Banner from './Banner.jsx'
import { buildLandmark } from './landmarks.js'
import { LAND, placeOf, toWorld } from './terrain.js'

const DRAG = 6 // pixels: a longer move is a drag, not a click

export default function Kingdom({ kingdom, active, visited, glowTexture, warming, shadows, onHover, onSelect }) {
  const { id, icon, color, capital } = kingdom
  const landmark = useMemo(() => buildLandmark(icon), [icon])
  const [x, z] = toWorld(...placeOf(kingdom))
  const state = useRef({ glow: 0 })
  const stone = useRef(null)
  const ring = useRef(null)
  const flag = useRef(null)

  useFrame(({ camera }, delta) => {
    const glow = MathUtils.damp(state.current.glow, active ? 1 : 0, 7, delta)
    state.current.glow = glow
    stone.current.emissiveIntensity = glow * 0.07
    ring.current.material.opacity = glow * 0.75
    ring.current.scale.setScalar(0.85 + glow * 0.15)
    // A neighbour's banner right in front of the camera would hide the kingdom the visitor arrives at
    const near = MathUtils.smoothstep(Math.hypot(camera.position.x - x, camera.position.y - LAND - 0.7, camera.position.z - z), 1.3, 2)
    flag.current.scale.setScalar(Math.max(glow, near, 0.001))
    ring.current.visible = glow > 0.01 || warming.current
  })

  return (
    <group position={[x, LAND - 0.01, z]} scale={capital ? 1.2 : 0.92}>
      <mesh geometry={landmark.solid} castShadow={shadows} receiveShadow={shadows}>
        <meshStandardMaterial ref={stone} vertexColors flatShading roughness={0.85} emissive="#ffb04a" emissiveIntensity={0} />
      </mesh>
      <mesh geometry={landmark.lit}>
        <meshBasicMaterial vertexColors color={[1.7, 1.7, 1.7]} />
      </mesh>
      <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[0.6, 0.66, 40]} />
        <meshBasicMaterial color={[1.3, 0.62, 0.1]} transparent depthWrite={false} blending={AdditiveBlending} />
      </mesh>
      <group ref={flag} position={[0.4, 0, -0.32]}>
        <Banner color={color} icon={icon} seed={x * 3} state={state} />
      </group>

      {/* The lantern: lit once the kingdom has been visited */}
      <group position={[-0.46, 0, 0.36]}>
        <mesh position={[0, 0.15, 0]}>
          <cylinderGeometry args={[0.012, 0.016, 0.3, 5]} />
          <meshStandardMaterial color="#3a332b" />
        </mesh>
        <mesh position={[0, 0.35, 0]}>
          <cylinderGeometry args={[0.035, 0.05, 0.1, 6]} />
          <meshBasicMaterial color={visited ? [1.7, 0.75, 0.16] : '#2a2723'} />
        </mesh>
        <mesh position={[0, 0.43, 0]}>
          <coneGeometry args={[0.055, 0.06, 6]} />
          <meshStandardMaterial color="#5a4a2a" />
        </mesh>
        {visited && (
          <sprite scale={0.6} position={[0, 0.35, 0]}>
            <spriteMaterial map={glowTexture} color="#ffa63d" transparent opacity={0.4} blending={AdditiveBlending} depthWrite={false} />
          </sprite>
        )}
      </group>

      {/* An invisible target, large enough for a finger. three.js still finds hidden meshes with the pointer. */}
      <mesh
        position={[0, 0.5, 0]}
        visible={false}
        onPointerOver={(event) => {
          event.stopPropagation()
          if (event.pointerType === 'mouse') onHover(id)
        }}
        onPointerOut={() => onHover(null)}
        onClick={(event) => {
          event.stopPropagation()
          if (event.delta < DRAG) onSelect(id)
        }}
      >
        <cylinderGeometry args={[0.6, 0.6, 1.1, 8]} />
      </mesh>
    </group>
  )
}
