import { useLayoutEffect, useMemo, useRef } from 'react'
import { Color, IcosahedronGeometry, ConeGeometry, Object3D, PlaneGeometry, BufferAttribute } from 'three'
import { MAP } from '../../lib/mapShapes.js'
import { SCALE, SEA, SIZE, smooth, toWorld } from './terrain.js'

const COLORS = Object.fromEntries(
  Object.entries({ sand: '#a08d5f', grass: '#5d6b38', meadow: '#7a7a42', swamp: '#33472f', field: '#7f9438', rock: '#6d675e', snow: '#d5dee3' }).map(
    ([name, value]) => [name, new Color(value)],
  ),
)

// One flat color per triangle gives the carved, low-poly look
function buildLand(terrain, columns, jute) {
  const plane = new PlaneGeometry(SIZE.width, SIZE.depth, columns, Math.round(columns * 0.62))
  plane.rotateX(-Math.PI / 2)
  const vertices = plane.attributes.position
  for (let i = 0; i < vertices.count; i++) {
    const [x, y] = [vertices.getX(i) * SCALE + MAP.width / 2, vertices.getZ(i) * SCALE + MAP.height / 2]
    vertices.setY(i, terrain.heightAt(x, y))
  }
  const land = plane.toNonIndexed()
  plane.dispose()
  const position = land.attributes.position
  const colors = new Float32Array(position.count * 3)
  const color = new Color()
  for (let i = 0; i < position.count; i += 3) {
    const mean = (axis) => (position.array[i * 3 + axis] + position.array[i * 3 + 3 + axis] + position.array[i * 3 + 6 + axis]) / 3
    const [x, height, y] = [mean(0) * SCALE + MAP.width / 2, mean(1), mean(2) * SCALE + MAP.height / 2]
    const patch = terrain.noise(x / 30, y / 30)
    color.copy(COLORS.grass).lerp(COLORS.meadow, patch)
    color.lerp(COLORS.swamp, smooth(500, 550, y) * 0.85)
    if (jute) color.lerp(COLORS.field, 1 - smooth(45, 85, Math.hypot(x - jute[0], (y - jute[1]) * 1.3)))
    color.lerp(COLORS.sand, 1 - smooth(SEA, SEA + 0.045, height))
    color.lerp(COLORS.rock, smooth(0.2, 0.3, height))
    // Snow lies on the high peaks, and everywhere in the far north
    color.lerp(COLORS.snow, Math.max(smooth(0.42, 0.56, height), (1 - smooth(70, 190, y + patch * 40)) * 0.8))
    color.multiplyScalar(0.92 + 0.16 * terrain.noise(x, y))
    for (let corner = 0; corner < 3; corner++) color.toArray(colors, (i + corner) * 3)
  }
  land.setAttribute('color', new BufferAttribute(colors, 3))
  land.computeVertexNormals()
  return land
}

function Scatter({ spots, geometry, color, scale, lift, shadows }) {
  const mesh = useRef(null)
  useLayoutEffect(() => {
    const item = new Object3D()
    spots.forEach(({ x, y, height, size, turn }, i) => {
      const [wx, wz] = toWorld(x, y)
      item.position.set(wx, height + lift * size, wz)
      item.rotation.y = turn
      item.scale.set(scale[0] * size, scale[1] * size, scale[0] * size)
      item.updateMatrix()
      mesh.current.setMatrixAt(i, item.matrix)
    })
    mesh.current.instanceMatrix.needsUpdate = true
  }, [spots, scale, lift])
  return (
    <instancedMesh ref={mesh} args={[geometry, undefined, spots.length]} castShadow={shadows} frustumCulled={false}>
      <meshStandardMaterial color={color} roughness={0.95} flatShading />
    </instancedMesh>
  )
}

const PINE = [0.045, 0.16]
const MANGROVE = [0.06, 0.05]
const STALK = [0.009, 0.13]

export default function Land({ terrain, jute, rich, shadows }) {
  const land = useMemo(() => buildLand(terrain, rich ? 150 : 100, jute), [terrain, rich, jute])
  const [cone, blob] = useMemo(() => [new ConeGeometry(1, 1, 5), new IcosahedronGeometry(1, 0)], [])
  const [pines, mangroves, stalks] = useMemo(() => {
    const open = ({ settlement, river }) => settlement > 48 && river > 17
    return [
      terrain.scatter(rich ? 330 : 150, 11, (spot) => open(spot) && spot.y < 490 && spot.height < 0.32 && spot.coast > 25 && terrain.noise(spot.x / 60, spot.y / 60) > 0.42),
      terrain.scatter(rich ? 200 : 90, 23, (spot) => open(spot) && spot.y > 505 && spot.x < 620 && spot.coast > 6),
      terrain.scatter(rich ? 340 : 140, 37, ({ x, y, settlement, river }) => jute && Math.hypot(x - jute[0], (y - jute[1]) * 1.3) < 78 && settlement > 26 && river > 20),
    ]
  }, [terrain, rich, jute])

  return (
    <>
      <mesh geometry={land} receiveShadow={shadows} castShadow={shadows}>
        <meshStandardMaterial vertexColors roughness={0.95} flatShading />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, SEA, 0]} receiveShadow={shadows}>
        <planeGeometry args={[SIZE.width, SIZE.depth]} />
        <meshStandardMaterial color="#1d3a48" roughness={0.25} metalness={0.35} />
      </mesh>
      <Scatter spots={pines} geometry={cone} color="#2f4630" scale={PINE} lift={0.07} shadows={shadows} />
      <Scatter spots={mangroves} geometry={blob} color="#3d5a35" scale={MANGROVE} lift={0.03} shadows={shadows} />
      <Scatter spots={stalks} geometry={cone} color="#9bb04a" scale={STALK} lift={0.06} shadows={false} />
    </>
  )
}
