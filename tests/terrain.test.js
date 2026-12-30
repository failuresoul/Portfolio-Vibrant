import { expect, test } from 'vitest'
import { loadRealm } from '../scripts/content.mjs'
import { kingdomSummary } from '../src/lib/kingdomSummary.js'
import { createTerrain, placeOf, SEA } from '../src/scenes/realm/terrain.js'

const { realm } = loadRealm()
const terrain = createTerrain(realm.kingdoms)

test('every kingdom stands on dry, level ground', () => {
  for (const kingdom of realm.kingdoms) {
    const [x, y] = placeOf(kingdom)
    const heights = [[0, 0], [30, 0], [-30, 0], [0, 30], [0, -30]].map(([dx, dy]) => terrain.heightAt(x + dx, y + dy))
    expect(Math.min(...heights), kingdom.id).toBeGreaterThan(SEA + 0.03)
    expect(Math.max(...heights) - Math.min(...heights), kingdom.id).toBeLessThan(0.05)
  }
})

test('the map has a river, a sea and mountains', () => {
  expect(terrain.heightAt(356, 60)).toBeLessThan(SEA)
  expect(terrain.heightAt(5, 5)).toBeLessThan(SEA)
  expect(terrain.heightAt(860, 105)).toBeGreaterThan(0.35)
})

test('every kingdom has a one-line summary made of real content', () => {
  const summaries = Object.fromEntries(realm.kingdoms.map((kingdom) => [kingdom.id, kingdomSummary(kingdom, realm)]))
  for (const text of Object.values(summaries)) expect(text).not.toMatch(/undefined|null|TODO|^\.$/)
  expect(summaries['iron-forge']).toBe('10 projects, including EduCore LMS, JudgeMate and CampusHive.')
  expect(summaries['jute-fields']).toContain('ECCE 2027')
})
