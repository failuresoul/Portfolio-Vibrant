import { describe, expect, test } from 'vitest'
import { loadRealm } from '../scripts/content.mjs'
import { pickQuality } from '../src/lib/capability.js'
import { parseDate } from '../src/lib/realm.js'

const { realm, todos } = loadRealm()

describe('realm', () => {
  test('has the seven kingdoms, each with a name, color and position', () => {
    expect(realm.kingdoms).toHaveLength(7)
    for (const { name, lore, color, position } of realm.kingdoms) {
      expect(name && lore).toBeTruthy()
      expect(color).toMatch(/^#[0-9A-F]{6}$/i)
      expect(position).toEqual({ x: expect.any(Number), y: expect.any(Number) })
    }
  })

  test('hides TODO values and the phone number', () => {
    expect(JSON.stringify(realm)).not.toMatch(/TODO|tel:|wa\.me|\+880/)
  })

  test('has no broken links between realm.config.json and the content', () => {
    expect(todos.filter((todo) => /does not exist|works: /.test(todo))).toEqual([])
    const slugs = realm.projects.map(({ slug }) => slug)
    expect(slugs).toEqual(expect.arrayContaining(realm.flagships))
    expect(realm.projects.filter(({ demo }) => demo)).not.toHaveLength(0)
  })

  test('puts every project in exactly one kingdom', () => {
    for (const { slug } of realm.projects) {
      expect(realm.kingdoms.filter(({ projects }) => projects.includes(slug)), slug).toHaveLength(1)
    }
  })

  test('builds the armory from project stacks', () => {
    const skills = realm.armory.flatMap((group) => group.skills)
    expect(skills.find(({ name }) => name === 'Java').projects.map(({ slug }) => slug)).toEqual(['educore-lms', 'fitconnectpro'])
    expect(skills.map(({ name }) => name)).not.toContain('GSM8K')
  })

  test('lists seasons newest first, and credits without the site owner', () => {
    const years = realm.seasons.map(({ year }) => year)
    expect(years).toEqual([...years].sort((a, b) => b - a))
    expect(realm.credits.coAuthors.length).toBeGreaterThan(0)
    expect(realm.credits.coAuthors.map(({ name }) => name)).not.toContain(realm.name)
  })
})

test('parseDate reads the start of a period', () => {
  expect(parseDate('Nov 2026 – Present')).toEqual({ year: 2026, month: 10 })
  expect(parseDate(2027)).toEqual({ year: 2027, month: null })
  expect(parseDate(null)).toBeNull()
})

test.each([
  ['2d', { webgl2: false, memory: 8, width: 1920 }],
  ['2d', { webgl2: true, reducedMotion: true, memory: 8, width: 1920 }],
  ['2d', { webgl2: true, memory: 2, width: 1920 }],
  ['2d', { webgl2: true, memory: 8, width: 390 }],
  ['low', { webgl2: true, memory: 4, width: 1366 }],
  ['medium', { webgl2: true, memory: undefined, width: 1920 }],
  ['high', { webgl2: true, memory: 8, width: 1920 }],
])('pickQuality returns %s', (quality, device) => {
  expect(pickQuality(device)).toBe(quality)
})
