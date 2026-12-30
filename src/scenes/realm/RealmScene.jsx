import { PerformanceMonitor, useProgress } from '@react-three/drei'
import { Canvas, useThree } from '@react-three/fiber'
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Vector3 } from 'three'
import { useGame } from '../../store/useGame.js'
import Fog from '../Fog.jsx'
import Particles from '../Particles.jsx'
import { flameTexture, glowTexture } from '../textures.js'
import Arrival from './Arrival.jsx'
import Clouds from './Clouds.jsx'
import Effects from './Effects.jsx'
import Hall from './Hall.jsx'
import Kingdom from './Kingdom.jsx'
import Land from './Land.jsx'
import Pilot from './Pilot.jsx'
import Raven from './Raven.jsx'
import { createTerrain, placeOf, SIZE, toWorld } from './terrain.js'

const SNOW_BOX = [SIZE.width, 2.6, 2.3]
const EMBER_BOX = [1.1, 1.7, 0.9]

// The whole table with the hall around it. The credits page uses it too.
export function World({ kingdoms, quality, selected, hovered, visited, journey, destination, onHover, onSelect, onReady }) {
  const { gl, scene, camera } = useThree()
  const shadows = quality !== 'low'
  const rich = quality === 'high'
  const terrain = useMemo(() => createTerrain(kingdoms), [kingdoms])
  const jute = useMemo(() => {
    const kingdom = kingdoms.find(({ icon }) => icon === 'leaf')
    return kingdom && placeOf(kingdom)
  }, [kingdoms])
  const [flame, glow] = useMemo(() => [flameTexture(), glowTexture()], [])
  const capital = kingdoms.find((kingdom) => kingdom.capital)
  const [forgeX, forgeZ] = toWorld(...placeOf(capital))
  // Flames, fog and particles read their strength from here
  const ambience = useRef({ torches: 1, fog: 0.42, snow: 0.9, embers: 1, dark: 0 })

  // Behind the loading screen everything is drawn once, so nothing has to be prepared in the middle of the show
  const warming = useRef(true)

  // Nothing that casts a shadow moves, so the shadow map is drawn once
  useEffect(() => {
    Object.assign(gl.shadowMap, { autoUpdate: false, needsUpdate: true })
    let live = true
    gl.compileAsync(scene, camera).then(() => {
      if (!live) return
      Object.assign(gl.shadowMap, { needsUpdate: true })
      setTimeout(() => {
        warming.current = false
        if (live) onReady()
      }, 120)
    })
    return () => {
      live = false
    }
  }, [gl, scene, camera, onReady])

  return (
    <>
      <hemisphereLight color="#a9bccb" groundColor="#3a2a1c" intensity={0.75} />
      <directionalLight
        color="#cfdcec"
        position={[-4.5, 8, -2.5]}
        intensity={1.7}
        castShadow={shadows}
        shadow-mapSize={rich ? [2048, 2048] : [1024, 1024]}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
        shadow-camera-far={18}
        shadow-bias={-0.0006}
        shadow-normalBias={0.02}
      />
      <Hall ambience={ambience} flame={flame} glow={glow} shadows={shadows} />
      <Land terrain={terrain} jute={jute} rich={rich} shadows={shadows} />
      {kingdoms.map((kingdom) => (
        <Kingdom
          key={kingdom.id}
          kingdom={kingdom}
          active={kingdom.id === selected || kingdom.id === hovered}
          visited={visited.includes(kingdom.id)}
          glowTexture={glow}
          warming={warming}
          shadows={shadows}
          onHover={onHover}
          onSelect={onSelect}
        />
      ))}
      <Raven journey={journey} warming={warming} />
      <Clouds journey={journey} warming={warming} />
      {destination && <Arrival key={destination.id} kingdom={destination} journey={journey} />}
      <Fog shot={ambience} count={rich ? 8 : 4} height={0.2} step={0.03} />
      <group position={[0, 0.1, -SIZE.depth / 2 + 1.05]}>
        <Particles shot={ambience} level="snow" count={rich ? 420 : 160} box={SNOW_BOX} color="#eef5f9" size={0.03} speed={-0.28} />
      </group>
      <group position={[forgeX, 0.4, forgeZ - 0.1]}>
        <Particles shot={ambience} level="embers" count={rich ? 60 : 30} box={EMBER_BOX} color="#ff9b3d" size={0.026} speed={0.4} additive />
      </group>
    </>
  )
}

// Pixel ratio with a limit on the number of drawn pixels, so big screens do not pay for the effects with frame rate
const BUDGET = { high: 1.6e6, medium: 1e6, low: 1e6 }
const startRatio = (quality) =>
  Math.max(0.75, Math.min(window.devicePixelRatio, quality === 'low' ? 1 : 1.5, Math.sqrt(BUDGET[quality] / (window.innerWidth * window.innerHeight))))

// The war table. `labels` and `minimap` are DOM nodes outside the canvas that follow the camera, and `pilot` can
// move the camera. `journey` is the running flight, if any: { flight, t, push, now }. `parked` stops the drawing.
export default function RealmScene({ kingdoms, quality, selected, hovered, visited, labels, minimap, pilot, journey, stick, destination, parked, onHover, onSelect, onProgress }) {
  const [dpr, setDpr] = useState(() => startRatio(quality))
  const [focus] = useState(() => new Vector3())
  const covered = useGame((state) => state.covered)
  const ready = useCallback(() => onProgress(1), [onProgress])

  useEffect(() => {
    onProgress(0.4)
    return useProgress.subscribe(({ progress }) => onProgress(0.4 + (progress / 100) * 0.3))
  }, [onProgress])

  return (
    <Canvas
      dpr={dpr}
      frameloop={parked || covered ? 'never' : 'always'}
      shadows={quality === 'low' ? false : 'percentage'}
      camera={{ fov: 42, near: 0.1, far: 45 }}
      gl={{ powerPreference: 'high-performance', antialias: quality === 'low' }}
      onPointerMissed={(event) => event.type === 'click' && onSelect(null)}
      aria-hidden="true"
    >
      <color attach="background" args={['#0a090b']} />
      <fog attach="fog" args={['#0a090b', 14, 28]} />
      <PerformanceMonitor onDecline={() => setDpr((value) => Math.max(0.75, value - 0.25))} />
      <Pilot ref={pilot} kingdoms={kingdoms} selected={selected} labels={labels} minimap={minimap} focus={focus} journey={journey} stick={stick} parked={parked} />
      <Suspense fallback={null}>
        <World {...{ kingdoms, quality, selected, hovered, visited, journey, destination, onHover, onSelect }} onReady={ready} />
        {quality !== 'low' && <Effects high={quality === 'high'} focus={focus} focused={Boolean(selected || destination)} />}
      </Suspense>
    </Canvas>
  )
}
