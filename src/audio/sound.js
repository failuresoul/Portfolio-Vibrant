// Two buses, music and sfx, on top of howler. Howler and the audio files are only downloaded once sound is on.
import { useGame } from '../store/useGame.js'

const FILES = {
  hover: 0.35,
  click: 0.6,
  parchment: 0.8,
  'seal-crack': 0.9,
  raven: 0.7,
  sword: 0.7,
  fire: 0.8,
  drums: 0.9,
  strike: 0.7,
  wind: 0.8,
}
export const SFX = Object.keys(FILES)

const MUSIC_LEVEL = 0.6
const DUCKED = 0.25

const url = (name) => `/audio/${name}.mp3`
const isOn = () => useGame.getState().soundOn

let library = null
let howls = null // name -> Howl, for the sfx bus
let track = null // the music that should play: { name, howl }
let ducks = 0

const sfxVolume = (name) => FILES[name] * useGame.getState().sfxVolume
const musicVolume = () => MUSIC_LEVEL * useGame.getState().musicVolume * (ducks > 0 ? DUCKED : 1)

async function load() {
  library ??= import('howler')
  const howler = await library
  howls ??= Object.fromEntries(SFX.map((name) => [name, new howler.Howl({ src: url(name), volume: sfxVolume(name) })]))
  return howler
}

export async function play(name) {
  if (!isOn()) return
  await load()
  // A hover sound that is still downloading would come too late
  if (!isOn() || (name === 'hover' && howls.hover.state() !== 'loaded')) return
  howls[name].play()
}

// Stops running effects, for example when a cutscene is skipped
export function stopSfx() {
  for (const howl of Object.values(howls ?? {})) howl.stop()
}

// Puts files in the browser cache without creating any audio, so they are ready if the visitor turns sound on
export const preloadSfx = (names) => names.map((name) => fetch(url(name)).then((response) => response.arrayBuffer()))

function fadeMusic(ms) {
  const howl = track?.howl
  if (howl) howl.fade(howl.volume(), musicVolume(), ms)
}

async function startMusic(fade) {
  const { Howl } = await load()
  if (!isOn() || !track) return
  track.howl ??= new Howl({ src: url(track.name), loop: true, volume: 0 })
  if (!track.howl.playing()) {
    track.howl.volume(0)
    track.howl.play()
  }
  fadeMusic(fade)
}

// Sets the current music. It starts now, or as soon as the visitor turns the sound on.
export function playMusic(name, { fade = 2000 } = {}) {
  if (track?.name === name) return
  stopMusic({ fade })
  track = { name, howl: null }
  if (isOn()) startMusic(fade)
}

export function stopMusic({ fade = 1000 } = {}) {
  const howl = track?.howl
  track = null
  if (!howl) return
  if (!howl.playing()) return void howl.unload()
  howl.once('fade', () => howl.unload())
  howl.fade(howl.volume(), 0, fade)
}

// Lowers the music during a cutscene. Call the returned function when it ends.
export function duck({ fade = 400 } = {}) {
  let released = false
  ducks += 1
  fadeMusic(fade)
  return () => {
    if (released) return
    released = true
    ducks -= 1
    fadeMusic(fade * 2)
  }
}

async function setMuted(muted) {
  if (!library) return
  const { Howler } = await library
  Howler.mute(muted)
}

// Follows the store: soundOn is the global mute, and the two volumes are the buses
export function initSound() {
  useGame.subscribe((state, before) => {
    if (state.soundOn !== before.soundOn) {
      if (state.soundOn) {
        load().then(() => setMuted(!isOn()))
        if (track) startMusic(1500)
      } else {
        setMuted(true)
        track?.howl?.pause()
        stopSfx()
      }
    }
    if (state.sfxVolume !== before.sfxVolume && howls) {
      for (const name of SFX) howls[name].volume(sfxVolume(name))
    }
    if (state.musicVolume !== before.musicVolume) track?.howl?.volume(musicVolume())
  })
  document.addEventListener('visibilitychange', () => setMuted(document.hidden || !isOn()))
}

// Props for a control that makes sounds. Touch has no hover, so only a mouse triggers that one.
export const hoverSound = { onPointerEnter: ({ pointerType }) => pointerType === 'mouse' && play('hover') }
