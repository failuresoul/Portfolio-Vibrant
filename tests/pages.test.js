import { readFileSync } from 'node:fs'
import { afterEach, expect, test, vi } from 'vitest'
import { parseAssets } from '../scripts/assets.mjs'
import { loadRealm, strip } from '../scripts/content.mjs'
import realm from '../src/lib/content.js'
import { getEpisode } from '../src/lib/episodes.js'
import { locationName } from '../src/lib/location.js'
import { PATHS, pageMeta } from '../src/lib/meta.js'

vi.stubGlobal('localStorage', { getItem: () => null, setItem() {}, removeItem() {} })
const { useGame } = await import('../src/store/useGame.js')
const fresh = useGame.getInitialState()
afterEach(() => useGame.setState(fresh, true))

test('missing facts are removed and logged with their place', () => {
  const todos = []
  expect(strip([{ slug: 'a', role: 'TODO: your role', tags: ['x', 'TODO'] }], 'projects', todos)).toEqual([{ slug: 'a', role: null, tags: ['x'] }])
  expect(todos).toEqual(['projects[a].role: your role', 'projects[a].tags[1]: '])
  expect(loadRealm().todos.length).toBeGreaterThan(0)
})

test('every page has its own address, title and description', () => {
  expect(new Set(PATHS).size).toBe(PATHS.length)
  expect(PATHS).toEqual(expect.arrayContaining(['/', '/council', '/chronicle', '/kingdom/iron-forge', '/battle/scriptguard']))
  const pages = PATHS.map(pageMeta)
  expect(new Set(pages.map(({ title }) => title)).size).toBe(PATHS.length)
  for (const { title, description } of pages) {
    expect(`${title} ${description}`).not.toMatch(/TODO|null|undefined/)
    expect(description.length).toBeGreaterThan(30)
  }
})

test('addresses: wrong ids lead nowhere, a slash at the end does not matter', () => {
  for (const path of ['/nope', '/kingdom/nope', '/kingdom/iron-forge/nope', '/battle/nope', '/kingdom/quantvale/judgemate']) expect(pageMeta(path)).toBeNull()
  expect(pageMeta('/council/')).toEqual(pageMeta('/council'))
  expect(getEpisode('iron-forge', 'judgemate').episode.title).toBe('JudgeMate')
  expect(getEpisode('quantvale', 'judgemate')).toBeUndefined()
  expect(locationName('/kingdom/iron-forge')).toBe('The Iron Forge')
  expect(locationName('/nope')).toBe('Lost in the fog')
})

test('every project and paper link opens a page', () => {
  for (const { link } of [...realm.projects, ...realm.battles]) expect(PATHS).toContain(link)
})

test('the store starts muted, in 2D, and only follows the device until the visitor chooses', () => {
  expect(fresh).toMatchObject({ soundOn: false, quality: '2d', qualityChosen: false, introSeen: false, reducedMotion: false })
  const { setDetectedQuality, setQuality, setAutoQuality } = fresh
  setDetectedQuality('high')
  expect(useGame.getState().quality).toBe('high')
  setQuality('low')
  setDetectedQuality('high')
  expect(useGame.getState().quality).toBe('low')
  setAutoQuality('medium')
  expect(useGame.getState()).toMatchObject({ quality: 'medium', qualityChosen: false })
})

test('every asset in ASSETS.md has a license', () => {
  const items = parseAssets(readFileSync('ASSETS.md', 'utf8')).flatMap((group) => group.items)
  expect(items.length).toBeGreaterThan(15)
  for (const { asset, license } of items) expect(`${asset}: ${license}`).toMatch(/: .*(CC0|OFL|Original|Public domain|own repositories|owner)/)
})
