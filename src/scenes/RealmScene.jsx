import { Canvas, useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Vector3 } from 'three'
import styles from './RealmScene.module.css'

const TABLE = { width: 10, depth: 6.4 }
const LABEL_GAP = 0.55
const point = new Vector3()

// Map positions are percentages, the same as on the parchment map
const toTable = ({ x, y }) => [(x / 100 - 0.5) * TABLE.width, 0, (y / 100 - 0.5) * TABLE.depth]

// Moves the camera back on narrow screens so the whole table fits, and keeps the HTML labels on their markers.
// The labels are normal links outside the canvas: drei's Html throws on unmount with React 19.3.
function View({ kingdoms, labels }) {
  useFrame(({ camera, size }) => {
    const distance = Math.max(1, 1.6 / (size.width / size.height))
    camera.position.set(0, 7.5 * distance, 5.5 * distance)
    camera.lookAt(0, 0, 0)
    camera.updateMatrixWorld()
    for (const { id, position } of kingdoms) {
      const [x, y, z] = toTable(position)
      point.set(x, y, z + LABEL_GAP).project(camera)
      const left = ((point.x + 1) / 2) * size.width
      const top = ((1 - point.y) / 2) * size.height
      labels.current[id]?.style.setProperty('transform', `translate(${left}px, ${top}px) translate(-50%, -50%)`)
    }
  })
  return null
}

// Placeholder: a flat table with one marker per kingdom
export default function RealmScene({ kingdoms, quality }) {
  const navigate = useNavigate()
  const labels = useRef({})

  return (
    <div className={styles.scene}>
      <Canvas frameloop="demand" dpr={quality === 'high' ? [1, 2] : 1} camera={{ fov: 50 }} aria-hidden="true">
        <View kingdoms={kingdoms} labels={labels} />
        <ambientLight intensity={1.2} />
        <directionalLight position={[4, 8, 3]} intensity={2} />
        <mesh position={[0, -0.1, 0]}>
          <boxGeometry args={[TABLE.width, 0.2, TABLE.depth]} />
          <meshStandardMaterial color="#E8DCC0" />
        </mesh>
        {kingdoms.map(({ id, color, capital, position }) => (
          <group key={id} position={toTable(position)}>
            <mesh position={[0, capital ? 0.45 : 0.3, 0]} onClick={() => navigate(`/kingdom/${id}`)}>
              <cylinderGeometry args={[0.18, 0.3, capital ? 0.9 : 0.6, 6]} />
              <meshStandardMaterial color={color} />
            </mesh>
          </group>
        ))}
      </Canvas>
      <nav aria-label="Map of the realm">
        <ul>
          {kingdoms.map(({ id, name }) => (
            <li key={id} ref={(node) => void (labels.current[id] = node)}>
              <Link to={`/kingdom/${id}`}>{name}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}
