// The shape of the land, as plain math on the 1000 x 620 map. 100 map units are 1 unit in the 3D scene.
import { COAST, HILL_PEAKS, MAP, RIVER } from '../../lib/mapShapes.js'
import { seeded } from '../random.js'

export const SCALE = 100
export const SEA = 0.05
export const LAND = 0.13
export const SIZE = { width: MAP.width / SCALE, depth: MAP.height / SCALE }

export const toWorld = (x, y) => [(x - MAP.width / 2) / SCALE, (y - MAP.height / 2) / SCALE]
// Kingdom positions are percentages of the map
export const placeOf = ({ position: { x, y } }) => [(x / 100) * MAP.width, (y / 100) * MAP.height]

// Points along a path made of M, Q and T commands
function sample(path, steps = 8) {
  const points = []
  let [px, py, cx, cy] = [0, 0, 0, 0]
  const curve = (x, y) => {
    for (let i = 1; i <= steps; i++) {
      const t = i / steps
      const u = 1 - t
      points.push([u * u * px + 2 * u * t * cx + t * t * x, u * u * py + 2 * u * t * cy + t * t * y])
    }
    ;[px, py] = [x, y]
  }
  for (const [, command, rest] of path.matchAll(/([MQT])([^MQTz]+)/g)) {
    const numbers = rest.match(/-?\d+/g).map(Number)
    if (command === 'M') {
      ;[px, py] = numbers
      points.push([px, py])
    } else if (command === 'Q') {
      ;[cx, cy] = numbers
      curve(numbers[2], numbers[3])
    } else {
      ;[cx, cy] = [2 * px - cx, 2 * py - cy]
      curve(numbers[0], numbers[1])
    }
  }
  return points
}

function distanceTo(line, x, y) {
  let best = Infinity
  for (let i = 1; i < line.length; i++) {
    const [ax, ay] = line[i - 1]
    const [dx, dy] = [line[i][0] - ax, line[i][1] - ay]
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)))
    best = Math.min(best, Math.hypot(x - ax - t * dx, y - ay - t * dy))
  }
  return best
}

function inside(polygon, x, y) {
  let result = false
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [[ax, ay], [bx, by]] = [polygon[i], polygon[j]]
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) result = !result
  }
  return result
}

const hash = (x, y) => {
  const value = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return value - Math.floor(value)
}
const mix = (a, b, t) => a + (b - a) * t
export const smooth = (from, to, value) => {
  const t = Math.max(0, Math.min(1, (value - from) / (to - from)))
  return t * t * (3 - 2 * t)
}
function noise(x, y) {
  const [ix, iy] = [Math.floor(x), Math.floor(y)]
  const [fx, fy] = [smooth(0, 1, x - ix), smooth(0, 1, y - iy)]
  return mix(mix(hash(ix, iy), hash(ix + 1, iy), fx), mix(hash(ix, iy + 1), hash(ix + 1, iy + 1), fx), fy)
}

const coast = sample(COAST)
// The river splits into a delta before it reaches the southern sea
const rivers = [
  sample(RIVER),
  [[352, 488], [318, 530], [296, 612]],
  [[352, 488], [352, 540], [346, 612]],
  [[385, 545], [440, 562], [470, 618]],
]
const NORTH = [[290, 88], [420, 92], [470, 78], [760, 88], [812, 76], [555, 62]]
const peaks = [...HILL_PEAKS, ...NORTH].map(([x, y], i) => ({ x, y, height: 0.4 + 0.28 * hash(i, 7) + (y < 160 ? 0.16 : 0), radius: 46 + 16 * hash(i, 3) }))

export function createTerrain(kingdoms) {
  const places = kingdoms.map(placeOf)
  const coastDistance = (x, y) => distanceTo(coast, x, y) * (inside(coast, x, y) ? 1 : -1)
  const riverDistance = (x, y) => Math.min(...rivers.map((river) => distanceTo(river, x, y)))
  const settlementDistance = (x, y) => Math.min(...places.map(([px, py]) => Math.hypot(x - px, y - py)))

  function heightAt(x, y) {
    const land = smooth(-8, 26, coastDistance(x, y))
    const wild = smooth(34, 78, settlementDistance(x, y))
    let mountain = 0
    for (const peak of peaks) {
      const k = 1 - Math.hypot(x - peak.x, y - peak.y) / peak.radius
      if (k > 0) mountain = Math.max(mountain, k ** 1.25 * peak.height * (0.75 + 0.5 * noise(x / 13, y / 13)))
    }
    const ground = LAND + wild * 0.09 * (noise(x / 46, y / 46) - 0.35)
    const dry = mix(-0.06, ground + mountain * wild, land)
    return mix(dry, -0.02, 1 - smooth(5, 14, riverDistance(x, y)))
  }

  // Random spots that pass `accept`, for trees and fields. Always the same ones.
  function scatter(count, seed, accept) {
    const random = seeded(seed)
    const spots = []
    for (let tries = 0; tries < count * 40 && spots.length < count; tries++) {
      const [x, y] = [random() * MAP.width, random() * MAP.height]
      const height = heightAt(x, y)
      if (height > SEA + 0.03 && accept({ x, y, height, settlement: settlementDistance(x, y), river: riverDistance(x, y), coast: coastDistance(x, y) })) {
        spots.push({ x, y, height, size: 0.7 + random() * 0.6, turn: random() * 6.3 })
      }
    }
    return spots
  }

  return { heightAt, riverDistance, coastDistance, scatter, noise }
}
