import { PerformanceMonitor, useProgress } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AdditiveBlending } from 'three'
import Letter from './Letter.jsx'
import Particles from './Particles.jsx'
import { cloudTexture, flameTexture, glowTexture, mapTexture, seeded, woodTexture } from './textures.js'

const TABLE = { width: 10, depth: 6.2 }
const EMBER_BOX = [5, 4, 4]
const SNOW_BOX = [13, 8, 11]
const TORCHES = [[-5.6, 0.7, -1.6], [5.6, 0.7, -1.6]]
const toTable = ({ x, y }) => [(x / 100 - 0.5) * TABLE.width, 0, (y / 100 - 0.5) * TABLE.depth]
const flicker = (time, seed) => 0.86 + 0.09 * Math.sin(time * 11 + seed) + 0.05 * Math.sin(time * 23.7 + seed * 3)

function Camera({ shot }) {
  useFrame(({ camera, clock }) => {
    const { camX, camY, camZ, lookX, lookY, lookZ } = shot.current
    const time = clock.elapsedTime
    // A little handheld movement keeps the still shots alive
    camera.position.set(camX + Math.sin(time * 0.31) * 0.03 * camY, camY + Math.sin(time * 0.23) * 0.02, camZ)
    camera.lookAt(lookX, lookY, lookZ)
  })
  return null
}

function Flame({ position, size, texture, glow, level, power, seed, shot }) {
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

// Low banks of fog that slide over the map
function Fog({ shot, count }) {
  const planes = useRef([])
  const texture = useMemo(() => cloudTexture(), [])
  const banks = useMemo(() => {
    const random = seeded(9)
    return Array.from({ length: count }, (_, i) => ({
      x: (random() - 0.5) * 10, y: 0.5 + i * 0.16, z: (random() - 0.5) * 6, size: 5 + random() * 3, speed: 0.08 + random() * 0.12, turn: random() * 6,
    }))
  }, [count])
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

function Towers({ kingdoms }) {
  return kingdoms.map(({ id, position, capital }) => (
    <group key={id} position={toTable(position)} scale={capital ? 1.5 : 1}>
      <mesh position={[0, 0.16, 0]}>
        <cylinderGeometry args={[0.09, 0.12, 0.32, 8]} />
        <meshStandardMaterial color="#55585e" metalness={0.5} roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.41, 0]}>
        <coneGeometry args={[0.13, 0.2, 8]} />
        <meshStandardMaterial color="#8d2020" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.2, 0.22, 0.05, 8]} />
        <meshStandardMaterial color="#D9A441" metalness={0.6} roughness={0.4} />
      </mesh>
    </group>
  ))
}

function World({ shot, kingdoms, rich, onReady }) {
  const { gl, scene, camera } = useThree()
  const [map, wood, flame, glow] = useMemo(() => [mapTexture(), woodTexture(), flameTexture(), glowTexture()], [])
  // The letter covers the centre of the map, so the capital only appears once the camera rises
  const towers = useRef(null)
  const ambient = useRef(null)
  useFrame(() => {
    towers.current.visible = shot.current.letter < 0.99
    const { fog, candle, dark } = shot.current
    ambient.current.intensity = candle * 0.55 * (1 - dark * 0.6) + fog * 0.3
  })

  // Compile the shaders behind the loading screen, not during the first shot
  useEffect(() => {
    let live = true
    gl.compileAsync(scene, camera).then(() => live && onReady())
    return () => {
      live = false
    }
  }, [gl, scene, camera, onReady])

  return (
    <>
      <ambientLight ref={ambient} color="#c9c2b4" />
      <mesh position={[0, -0.16, 0]}>
        <boxGeometry args={[13.5, 0.3, 9]} />
        <meshStandardMaterial map={wood} roughness={0.75} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[TABLE.width, TABLE.depth]} />
        <meshStandardMaterial map={map} roughness={0.95} />
      </mesh>
      <group ref={towers}>
        <Towers kingdoms={kingdoms} />
      </group>
      <Letter shot={shot} />
      <group position={[1.05, 0, -0.55]}>
        <mesh position={[0, 0.2, 0]}>
          <cylinderGeometry args={[0.09, 0.1, 0.4, 20]} />
          <meshStandardMaterial color="#e9dcb8" emissive="#6b3510" emissiveIntensity={0.7} roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.02, 0]}>
          <cylinderGeometry args={[0.24, 0.2, 0.04, 24]} />
          <meshStandardMaterial color="#6a5a35" metalness={0.8} roughness={0.35} />
        </mesh>
        <Flame position={[0, 0.42, 0]} size={0.3} power={5} seed={1} level="candle" texture={flame} glow={glow} shot={shot} />
      </group>
      {TORCHES.map((position, i) => (
        <Flame key={i} position={position} size={0.95} power={15} seed={i * 4 + 2} level="torches" texture={flame} glow={glow} shot={shot} />
      ))}
      <Fog shot={shot} count={rich ? 9 : 5} />
      <Particles shot={shot} level="embers" count={rich ? 220 : 80} box={EMBER_BOX} color="#ff9b3d" size={0.03} speed={0.55} additive />
      <Particles shot={shot} level="snow" count={rich ? 420 : 160} box={SNOW_BOX} color="#dfeaf0" size={0.035} speed={-0.35} />
    </>
  )
}

// Tells the loading screen how much of the 3D scene is ready, from 0 to 1. Mounting means the code has arrived.
export default function IntroScene({ shot, kingdoms, quality, active, onProgress }) {
  const [dpr, setDpr] = useState(quality === 'high' ? 1.5 : 1)
  const ready = useCallback(() => onProgress(1), [onProgress])

  useEffect(() => {
    onProgress(0.4)
    return useProgress.subscribe(({ progress }) => onProgress(0.4 + (progress / 100) * 0.3))
  }, [onProgress])

  return (
    <Canvas dpr={dpr} frameloop={active ? 'always' : 'never'} camera={{ fov: 45, near: 0.05, far: 40 }} gl={{ powerPreference: 'high-performance' }} aria-hidden="true">
      <color attach="background" args={['#050506']} />
      <PerformanceMonitor onDecline={() => setDpr((value) => Math.max(0.75, value - 0.25))} />
      <Camera shot={shot} />
      <Suspense fallback={null}>
        <World shot={shot} kingdoms={kingdoms} rich={quality !== 'low'} onReady={ready} />
      </Suspense>
    </Canvas>
  )
}
