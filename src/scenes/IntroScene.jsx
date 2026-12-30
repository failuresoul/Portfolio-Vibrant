import { PerformanceMonitor, useProgress } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Flame from './Flame.jsx'
import Fog from './Fog.jsx'
import Letter from './Letter.jsx'
import Particles from './Particles.jsx'
import { flameTexture, glowTexture, mapTexture, woodTexture } from './textures.js'

const TABLE = { width: 10, depth: 6.2 }
const EMBER_BOX = [5, 4, 4]
const SNOW_BOX = [13, 8, 11]
const TORCHES = [[-5.6, 0.7, -1.6], [5.6, 0.7, -1.6]]
const toTable = ({ x, y }) => [(x / 100 - 0.5) * TABLE.width, 0, (y / 100 - 0.5) * TABLE.depth]

function Camera({ shot }) {
  useFrame(({ camera, clock, size }) => {
    const { camX, camY, camZ, lookX, lookY, lookZ } = shot.current
    const time = clock.elapsedTime
    // A little handheld movement keeps the still shots alive
    camera.position.set(camX + Math.sin(time * 0.31) * 0.03 * camY, camY + Math.sin(time * 0.23) * 0.02, camZ)
    camera.lookAt(lookX, lookY, lookZ)
    // Portrait screens get a wider lens, so the letter and the map still fit
    const fov = Math.min(78, 2 * Math.atan(Math.tan(Math.PI / 8) * Math.max(1, 1.15 / (size.width / size.height))) * (180 / Math.PI))
    if (Math.abs(camera.fov - fov) > 0.1) {
      Object.assign(camera, { fov })
      camera.updateProjectionMatrix()
    }
  })
  return null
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
