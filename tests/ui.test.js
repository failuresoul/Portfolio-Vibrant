import { beforeEach, expect, test, vi } from 'vitest'
import { finishedQuests } from '../src/lib/quests.js'
import { roman } from '../src/lib/roman.js'

const created = []
vi.mock('howler', () => ({
  Howler: { mute: vi.fn() },
  Howl: class {
    constructor({ src, volume }) {
      Object.assign(this, { src, level: volume, plays: 0, target: volume })
      created.push(this)
    }
    state = () => 'loaded'
    playing = () => this.plays > 0
    play() { this.plays++ }
    pause() {}
    stop() {}
    unload() {}
    once() {}
    volume(value) {
      if (value === undefined) return this.level
      this.level = value
      this.target = value
      return this
    }
    fade(_from, to) { this.target = to }
  },
}))
vi.stubGlobal('document', { addEventListener() {}, hidden: false })
vi.stubGlobal('localStorage', { getItem: () => null, setItem() {}, removeItem() {} })

const { initSound, play, playMusic, duck } = await import('../src/audio/sound.js')
const { useGame } = await import('../src/store/useGame.js')
const settle = () => new Promise((resolve) => setTimeout(resolve, 20))
const find = (name) => created.find(({ src }) => src === `/audio/${name}.mp3`)

initSound()
beforeEach(() => useGame.getState().setSound(false))

test('nothing is loaded or played until sound is on, then music starts and can be ducked', async () => {
  playMusic('realm')
  await play('click')
  await settle()
  expect(created).toHaveLength(0)

  useGame.getState().setSound(true)
  await settle()
  const music = find('realm')
  expect(music.plays).toBe(1)
  expect(find('click').plays).toBe(0)
  await play('click')
  expect(find('click').plays).toBe(1)

  const normal = music.target
  const [first, second] = [duck(), duck()]
  expect(music.target).toBeCloseTo(normal / 4)
  first()
  first()
  expect(music.target).toBeCloseTo(normal / 4)
  second()
  expect(music.target).toBeCloseTo(normal)

  useGame.getState().setVolumes({ musicVolume: 0, sfxVolume: 0 })
  expect(music.level).toBe(0)
  expect(find('click').level).toBe(0)
  useGame.getState().setSound(false)
  await play('click')
  expect(find('click').plays).toBe(1)
})

test('roman numerals', () => {
  expect([1, 2, 4, 9, 14].map(roman)).toEqual(['I', 'II', 'IV', 'IX', 'XIV'])
})

test('quests finish by path, kingdoms, episodes or a whole season', () => {
  const quests = [{ id: 'a', goal: { path: '/works/' } }, { id: 'b', goal: { allKingdoms: true } }, { id: 'c', goal: { episodes: 1 } }, { id: 'd', goal: { season: true } }, { id: 'e', goal: { raven: true } }]
  const seasons = [{ id: 'k', slugs: ['x', 'y'] }, ...Array(6).fill({ id: 'empty', slugs: [] })]
  const watch = (...watchedEpisodes) => finishedQuests(quests, { pathname: '/', visitedKingdoms: [], watchedEpisodes, seasons })
  expect(watch()).toEqual([])
  expect(finishedQuests(quests, { pathname: '/', visitedKingdoms: [], ravenSent: true, seasons })).toEqual(['e'])
  expect(watch('k/x')).toEqual(['c'])
  expect(watch('k/x', 'k/y')).toEqual(['c', 'd'])
  const at = (pathname, count) => finishedQuests(quests, { pathname, visitedKingdoms: Array(count).fill('x'), seasons })
  expect(at('/works/judgemate', 0)).toEqual(['a'])
  expect(at('/', 7)).toEqual(['b'])
  expect(at('/', 6)).toEqual([])
})
