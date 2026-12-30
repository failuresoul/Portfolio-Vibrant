// One building per kingdom, put together from simple shapes and merged into a single mesh with vertex colors
import { BoxGeometry, BufferAttribute, Color, ConeGeometry, CylinderGeometry, Euler, IcosahedronGeometry, Matrix4, Quaternion, TorusGeometry, Vector3 } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

const STONE = '#8b8378'
const DARK = '#57524c'
const ROOF = '#6e2a22'
const WOOD = '#6b4a2c'
const GOLD = '#c8963c'
const THATCH = '#a48a4e'

const box = (color, size, at, turn) => ({ shape: new BoxGeometry(...size), color, at, turn })
const tower = (color, radius, height, at, sides = 8) => ({ shape: new CylinderGeometry(radius * 0.88, radius, height, sides), color, at })
const cone = (color, radius, height, at, sides = 8) => ({ shape: new ConeGeometry(radius, height, sides), color, at })
const ball = (color, radius, at) => ({ shape: new IcosahedronGeometry(radius, 1), color, at })
const roofedTower = (x, z, height, radius) => [tower(STONE, radius, height, [x, height / 2, z]), cone(ROOF, radius * 1.35, radius * 2, [x, height + radius, z])]
const row = (count, build) => Array.from({ length: count }, (_, i) => build(i)).flat()

// `solid` is lit by the scene. `lit` glows on its own: windows, fire, water.
const BUILDINGS = {
  forge: {
    solid: [
      box(DARK, [0.62, 0.26, 0.42], [0, 0.13, 0]),
      box(ROOF, [0.68, 0.06, 0.26], [0, 0.31, 0.1], [0.5, 0, 0]),
      box(ROOF, [0.68, 0.06, 0.26], [0, 0.31, -0.1], [-0.5, 0, 0]),
      ...[-0.2, 0.2].flatMap((x) => [tower(STONE, 0.065, 0.62, [x, 0.31, -0.13]), tower(DARK, 0.08, 0.05, [x, 0.63, -0.13])]),
      box(DARK, [0.2, 0.05, 0.08], [0.02, 0.13, 0.34]),
      box(DARK, [0.08, 0.1, 0.06], [0.02, 0.05, 0.34]),
      ...roofedTower(-0.42, 0.08, 0.42, 0.1),
      ...roofedTower(0.42, 0.08, 0.42, 0.1),
    ],
    lit: [box('#ff7a26', [0.18, 0.17, 0.02], [0, 0.09, 0.215]), ...[-0.2, 0.2].map((x) => tower('#ff7a26', 0.05, 0.02, [x, 0.66, -0.13]))],
  },
  keep: {
    solid: [
      tower(STONE, 0.17, 0.72, [0, 0.36, 0]),
      ...row(8, (i) => box(STONE, [0.06, 0.07, 0.05], [Math.sin((i * Math.PI) / 4) * 0.16, 0.75, Math.cos((i * Math.PI) / 4) * 0.16], [0, (i * Math.PI) / 4, 0])),
      cone(ROOF, 0.13, 0.26, [0, 0.86, 0]),
      box(DARK, [0.66, 0.16, 0.05], [0, 0.08, 0.26]),
      ...roofedTower(-0.33, 0.24, 0.32, 0.08),
      ...roofedTower(0.33, 0.24, 0.32, 0.08),
      box(STONE, [0.3, 0.24, 0.24], [0.22, 0.12, -0.05]),
    ],
    lit: [box('#ffc66b', [0.05, 0.09, 0.02], [0, 0.5, 0.155]), box('#ffc66b', [0.04, 0.06, 0.02], [0, 0.28, 0.165])],
  },
  spring: {
    solid: [
      { shape: new TorusGeometry(0.27, 0.05, 6, 14), color: STONE, at: [0, 0.04, 0], turn: [Math.PI / 2, 0, 0] },
      ...row(6, (i) => {
        const [x, z] = [Math.sin((i * Math.PI) / 3) * 0.36, Math.cos((i * Math.PI) / 3) * 0.36]
        return [tower(STONE, 0.03, 0.34, [x, 0.17, z], 6), box(DARK, [0.09, 0.04, 0.09], [x, 0.36, z])]
      }),
      tower(STONE, 0.05, 0.2, [0, 0.1, 0]),
    ],
    lit: [tower('#4fb3ab', 0.25, 0.03, [0, 0.05, 0], 14), ball('#8fe6da', 0.06, [0, 0.24, 0])],
  },
  scales: {
    solid: [
      box(DARK, [0.5, 0.08, 0.36], [0, 0.04, 0]),
      box(STONE, [0.38, 0.07, 0.26], [0, 0.11, 0]),
      tower(STONE, 0.045, 0.5, [0, 0.38, 0]),
      box(GOLD, [0.6, 0.03, 0.03], [0, 0.62, 0], [0, 0, 0.12]),
      ...[-1, 1].flatMap((side) => [
        box(GOLD, [0.008, 0.2, 0.008], [side * 0.28, 0.52 + side * 0.035, 0]),
        tower(GOLD, 0.1, 0.025, [side * 0.28, 0.42 + side * 0.035, 0], 10),
      ]),
      box(STONE, [0.1, 0.1, 0.1], [-0.28, 0.45, 0]),
      ...roofedTower(-0.4, -0.2, 0.3, 0.07),
      ...roofedTower(0.4, -0.2, 0.3, 0.07),
    ],
    lit: [ball('#cfe8f5', 0.05, [0, 0.68, 0]), box('#cfe8f5', [0.05, 0.05, 0.05], [0.28, 0.5, 0])],
  },
  wall: {
    solid: [
      ...row(5, (i) => {
        const angle = (i - 2) * 0.42
        const at = (radius, y) => [Math.sin(angle) * radius, y, Math.cos(angle) * radius - 0.42]
        return [
          box(STONE, [0.28, 0.34, 0.09], at(0.6, 0.17), [0, angle, 0]),
          ...[-0.08, 0.08].map((offset) => box(STONE, [0.07, 0.07, 0.09], [Math.sin(angle) * 0.6 + offset * Math.cos(angle), 0.37, Math.cos(angle) * 0.6 - 0.42 - offset * Math.sin(angle)], [0, angle, 0])),
        ]
      }),
      ...roofedTower(-0.55, -0.12, 0.5, 0.11),
      ...roofedTower(0.55, -0.12, 0.5, 0.11),
      box(WOOD, [0.13, 0.2, 0.02], [0, 0.1, 0.235]),
    ],
    lit: [box('#ffc66b', [0.03, 0.07, 0.01], [-0.1, 0.24, 0.225]), box('#ffc66b', [0.03, 0.07, 0.01], [0.1, 0.24, 0.225])],
  },
  banner: {
    solid: [
      ...row(14, (i) => {
        const angle = (i / 14) * Math.PI * 1.7 + 0.5
        return cone(WOOD, 0.035, 0.24, [Math.sin(angle) * 0.4, 0.12, Math.cos(angle) * 0.34], 5)
      }),
      ...[-0.13, 0.13].map((x) => cone(THATCH, 0.14, 0.24, [x, 0.12, 0.02], 6)),
      ...[-0.07, 0.07].flatMap((x) => [-0.07, 0.07].map((z) => box(WOOD, [0.02, 0.5, 0.02], [x, 0.25, z - 0.2]))),
      box(WOOD, [0.22, 0.03, 0.22], [0, 0.5, -0.2]),
      cone(THATCH, 0.18, 0.14, [0, 0.68, -0.2], 4),
    ],
    lit: [ball('#ff9b3d', 0.035, [0, 0.05, 0.22]), ball('#ffc66b', 0.03, [0, 0.56, -0.2])],
  },
  leaf: {
    solid: [
      box(WOOD, [0.34, 0.16, 0.24], [0, 0.1, 0]),
      box(THATCH, [0.42, 0.03, 0.2], [0, 0.24, 0.08], [0.6, 0, 0]),
      box(THATCH, [0.42, 0.03, 0.2], [0, 0.24, -0.08], [-0.6, 0, 0]),
      ...[-0.28, 0.3].flatMap((x) => [tower(THATCH, 0.07, 0.1, [x, 0.05, 0.16]), cone(THATCH, 0.08, 0.09, [x, 0.14, 0.16])]),
      box(WOOD, [0.02, 0.44, 0.02], [0.27, 0.22, -0.12]),
      box(WOOD, [0.3, 0.02, 0.02], [0.27, 0.4, -0.12], [0, 0, 0.3]),
    ],
    lit: [box('#ffc66b', [0.06, 0.07, 0.01], [0, 0.09, 0.125])],
  },
}

function merge(parts) {
  const matrix = new Matrix4()
  const geometry = mergeGeometries(
    parts.map(({ shape, color, at, turn = [0, 0, 0] }) => {
      const part = shape.index ? shape.toNonIndexed() : shape
      part.applyMatrix4(matrix.compose(new Vector3(...at), new Quaternion().setFromEuler(new Euler(...turn)), new Vector3(1, 1, 1)))
      const { r, g, b } = new Color(color)
      const colors = new Float32Array(part.attributes.position.count * 3)
      for (let i = 0; i < colors.length; i += 3) colors.set([r, g, b], i)
      part.setAttribute('color', new BufferAttribute(colors, 3))
      part.deleteAttribute('uv')
      return part
    }),
  )
  geometry.computeVertexNormals()
  return geometry
}

export function buildLandmark(icon) {
  const { solid, lit } = BUILDINGS[icon]
  return { solid: merge(solid), lit: merge(lit) }
}
