import { Canvas, useFrame } from '@react-three/fiber'
import { Suspense, useCallback, useRef, useState } from 'react'
import { World } from './RealmScene.jsx'

const ignore = () => {}

// Slow circles over the table. The speed never changes, so nobody gets dizzy.
function Drift() {
  useFrame(({ camera, clock }) => {
    const time = clock.elapsedTime * 0.045
    camera.position.set(Math.sin(time) * 4.2, 2.9 + Math.sin(time * 0.7) * 0.5, 4.6 + Math.cos(time) * 0.9)
    camera.lookAt(Math.sin(time + 0.6) * 2.4, 0, -0.4)
  })
  return null
}

export default function CreditsScene({ kingdoms, quality, visited, className }) {
  const [ready, setReady] = useState(false)
  const journey = useRef(null)
  const show = useCallback(() => setReady(true), [])
  return (
    <div className={className} data-ready={ready} aria-hidden="true">
      <Canvas dpr={1} shadows={quality === 'low' ? false : 'percentage'} camera={{ fov: 42, near: 0.1, far: 45, position: [0, 3, 5] }} gl={{ powerPreference: 'high-performance' }}>
        <color attach="background" args={['#0a090b']} />
        <fog attach="fog" args={['#0a090b', 9, 22]} />
        <Drift />
        <Suspense fallback={null}>
          <World {...{ kingdoms, quality, visited, journey }} selected={null} hovered={null} destination={null} onHover={ignore} onSelect={ignore} onReady={show} />
        </Suspense>
      </Canvas>
    </div>
  )
}
