import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { loadRealm } from '../scripts/content.mjs'
import { readmeToHtml } from '../scripts/readme.mjs'
import { pickQuality } from '../src/lib/capability.js'
import { parseDate } from '../src/lib/realm.js'
import { kingdomRecap } from '../src/lib/recap.js'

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

  test('makes every project and paper one episode of exactly one kingdom', () => {
    const papers = JSON.parse(readFileSync('content/publications.json', 'utf8'))
    const works = [...realm.projects.map(({ slug }) => `project ${slug}`), ...papers.map(({ id }) => `paper ${id}`)]
    const episodes = realm.kingdoms.flatMap((kingdom) => kingdom.episodes.map(({ kind, ref }) => `${kind} ${ref}`))
    expect(episodes.toSorted()).toEqual(works.toSorted())
    for (const { episodes: own } of realm.kingdoms) expect(new Set(own.map(({ slug }) => slug)).size).toBe(own.length)
  })

  test('every recap line and season comes from the content', () => {
    expect(realm.kingdoms.map(({ season }) => season).toSorted()).toEqual([1, 2, 3, 4, 5, 6, 7])
    for (const kingdom of realm.kingdoms) {
      const lines = kingdomRecap(kingdom, realm)
      expect(lines.length).toBeGreaterThan(1)
      expect(lines.length).toBeLessThanOrEqual(3)
      expect(lines.join()).not.toMatch(/null|undefined|: \./)
    }
  })

  test('READMEs are safe HTML without passwords or emoji', () => {
    const readmes = JSON.parse(readFileSync('content/readmes.json', 'utf8'))
    for (const [repo, markdown] of Object.entries(readmes)) {
      const html = readmeToHtml(markdown, repo)
      expect(html).not.toMatch(/<script|<style|<iframe|\son\w+=|javascript:|\sstyle=/i)
      expect(html.replace(/<(pre|code)[\s\S]*?<\/\1>/g, '')).not.toMatch(/(?![©®™])\p{Extended_Pictographic}/u)
      expect(markdown).not.toMatch(/password:\s*`?\S/i)
    }
    expect(readmeToHtml('<script>x</script>\n\n[a](javascript:x)\n\n<img src=x onerror=y>', 'r')).not.toMatch(/script|onerror/)
  })

  test('builds the armory from project stacks', () => {
    const skills = realm.armory.flatMap((group) => group.skills)
    expect(skills.find(({ name }) => name === 'Java').projects.map(({ slug }) => slug)).toEqual(['educore-lms', 'fitconnectpro'])
    expect(skills.map(({ name }) => name)).not.toContain('GSM8K')
  })

  test('lists seasons newest first, and credits without the site owner', () => {
    const years = realm.seasons.map(({ year }) => year)
    const papers = realm.battles.filter(({ year }) => year).length
    expect(realm.seasons.flatMap(({ events }) => events).filter(({ type }) => type === 'Paper')).toHaveLength(papers)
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
  ['medium', { webgl2: true, memory: 8, width: 390 }],
  ['low', { webgl2: true, memory: 4, width: 1366 }],
  ['medium', { webgl2: true, memory: undefined, width: 1920 }],
  ['high', { webgl2: true, memory: 8, width: 1920 }],
])('pickQuality returns %s', (quality, device) => {
  expect(pickQuality(device)).toBe(quality)
})
