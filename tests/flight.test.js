import { expect, test } from 'vitest'
import { loadRealm } from '../scripts/content.mjs'
import { arrivalPose, createFlight } from '../src/scenes/realm/flight.js'
import { createTerrain, placeOf, SCALE, toWorld } from '../src/scenes/realm/terrain.js'

const { realm } = loadRealm()
const view = [0, 6.5, 5.9, 0, 0, 0.3]
const spots = realm.kingdoms.map((kingdom) => toWorld(...placeOf(kingdom)))
const pairs = spots.flatMap((from) => spots.map((to) => [from, to]))

test('every flight takes 2.5 to 4 seconds, starts at the camera and ends at the gate', () => {
  for (const [from, to] of pairs) {
    const flight = createFlight({ view, from, to })
    expect(flight.duration).toBeGreaterThanOrEqual(2.5)
    expect(flight.duration).toBeLessThanOrEqual(4)
    const first = flight.sample(0)
    expect([...first.eye, ...first.look]).toEqual(view)
    const last = flight.sample(1)
    arrivalPose(to, false).forEach((value, i) => expect([...last.eye, ...last.look][i]).toBeCloseTo(value))
  }
})

test('the camera moves without jumps and never touches the land', () => {
  const terrain = createTerrain(realm.kingdoms)
  const origin = toWorld(0, 0)
  for (const [from, to] of pairs) {
    const flight = createFlight({ view, from, to })
    let before = null
    for (let i = 0; i <= 200; i++) {
      const { eye, look } = flight.sample(i / 200)
      const [x, z] = [(eye.x - origin[0]) * SCALE, (eye.z - origin[1]) * SCALE]
      expect(eye.y).toBeGreaterThan(terrain.heightAt(x, z) + 0.15)
      expect(eye.distanceTo(look)).toBeGreaterThan(0.8)
      if (before) expect(eye.distanceTo(before)).toBeLessThan(0.2)
      before = eye.clone()
    }
  }
})
