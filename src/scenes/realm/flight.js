// The raven's path between two kingdoms, and the camera that follows it. Pure math: GSAP only moves `t` and `push`.
import { CatmullRomCurve3, Vector3 } from 'three'
import { smooth } from './terrain.js'

const UP = new Vector3(0, 1, 0)
const CLOUDS = 12

// In front of the gate. `push` (0 to 1) moves the camera in while the gate opens.
export const arrivalPose = ([x, z], portrait, push = 0) => [x, 0.95, z + (3.1 - push * 0.9) * (portrait ? 1.35 : 1), x, 0.52, z]

// `view` is the camera now: [x, y, z, lookX, lookY, lookZ]
export function createFlight({ view, from, to, portrait = false }) {
  const same = Math.hypot(to[0] - from[0], to[1] - from[1]) < 0.5
  // Already there: the raven comes in from the edge of the land instead
  const start = same ? [to[0] - 2.4, to[1] + 1.2] : from
  const [dx, dz] = [to[0] - start[0], to[1] - start[1]]
  const distance = Math.hypot(dx, dz)
  const along = (part, bend, y) => new Vector3(start[0] + dx * part - dz * bend, y, start[1] + dz * part + dx * bend)
  const curve = new CatmullRomCurve3([along(0, 0, 0.85), along(0.3, 0.14, 1.45), along(0.7, 0.12, 1.55), along(1, 0, 1)])

  const [eye, look] = [new Vector3(...view.slice(0, 3)), new Vector3(...view.slice(3))]
  const [chase, ahead, end] = [new Vector3(), new Vector3(), new Vector3()]
  const now = { raven: new Vector3(), heading: new Vector3(), eye: new Vector3(), look: new Vector3() }

  return {
    duration: Math.min(4, Math.max(2.5, 2.4 + distance * 0.22)),
    clouds: Array.from({ length: CLOUDS }, (_, i) => {
      const t = 0.15 + (i / CLOUDS) * 0.6
      return { t, at: curve.getPointAt(t), side: curve.getTangentAt(t).cross(UP).normalize().multiplyScalar(i % 2 ? 1 : -1) }
    }),
    // The returned object is reused on every call
    sample(t, push = 0) {
      curve.getPointAt(t, now.raven)
      curve.getTangentAt(t, now.heading)
      // Behind the raven, but always on the south side, because every gate faces south
      chase.set(-now.heading.x * 0.8, 0, 1 - now.heading.z * 0.8).normalize().multiplyScalar(1.8).add(now.raven)
      chase.y += 0.65
      ahead.copy(now.raven).addScaledVector(now.heading, 0.5)
      const [follow, land] = [smooth(0, 0.35, t), smooth(0.55, 1, t)]
      const pose = arrivalPose(to, portrait, push)
      now.eye.lerpVectors(eye, chase, follow).lerp(end.fromArray(pose), land)
      now.look.lerpVectors(look, ahead, follow).lerp(end.fromArray(pose, 3), land)
      return now
    },
  }
}
