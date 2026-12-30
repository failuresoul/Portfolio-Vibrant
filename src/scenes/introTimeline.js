import gsap from 'gsap'
import { play, stopSfx } from '../audio/sound.js'
import { END, START } from './shot.js'

const pick = (source, ...keys) => Object.fromEntries(keys.map((key) => [key, source[key]]))
const CAMERA = ['camX', 'camY', 'camZ', 'lookX', 'lookY', 'lookZ']

// The name is hammered in letter by letter. Returns the time of the last hit.
function strikeName(timeline, { words, stage, burst }, start, gap, pause) {
  let time = start
  for (const word of words) {
    for (const letter of word.children) {
      const hit = time + 0.12
      timeline
        .fromTo(letter, { opacity: 0, scale: 2.6, y: -30 }, { opacity: 1, scale: 1, y: 0, duration: 0.12, ease: 'power3.in' }, time)
        .fromTo(letter, { '--heat': 1 }, { '--heat': 0, duration: 0.9, ease: 'power1.out' }, hit)
        .call(() => {
          burst(letter)
          play('strike')
        }, null, hit)
      time += gap
    }
    timeline.fromTo(stage, { y: 5 }, { y: 0, duration: 0.3, ease: 'elastic.out(1.5, 0.3)', immediateRender: false }, time - gap + 0.12)
    time += pause
  }
  return time - pause
}

function fullIntro(timeline, shot, ui) {
  Object.assign(shot, START)
  timeline
    // Darkness, then one candle
    .call(() => play('fire'), null, 0.9)
    .to(shot, { candle: 1, duration: 1.6, ease: 'elastic.out(1, 0.6)' }, 1)
    // Push in on the sealed letter
    .to(shot, { camX: 0.15, camY: 1.35, camZ: 1.5, lookX: 0, lookY: 0.1, lookZ: 0, duration: 5, ease: 'power2.inOut' }, 2.4)
    // The seal cracks
    .call(() => play('seal-crack'), null, 7.3)
    .to(shot, { crack: 1, duration: 0.9, ease: 'power3.out' }, 7.3)
    .to(shot, { debris: 1, duration: 1.4, ease: 'none' }, 7.3)
    .call(() => play('parchment'), null, 8.1)
    .to(shot, { unroll: 1, duration: 1.7, ease: 'power2.inOut' }, 8.1)
    .to(shot, { camY: 1.9, camZ: 1.7, duration: 3, ease: 'sine.inOut' }, 8.1)
    // Embers rise, and the name is struck
    .to(shot, { embers: 1, duration: 2 }, 9.6)
    .to(shot, { dark: 1, duration: 1.2 }, 10)
    .call(() => play('drums'), null, 11)
  const last = strikeName(timeline, ui, 11, 0.19, 0.28)
  timeline
    .fromTo(ui.subtitle, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 1.2 }, last + 0.3)
    // The camera rises over the realm. The veil keeps the title readable over the bright map.
    .fromTo(ui.veil, { opacity: 0 }, { opacity: 1, duration: 2.5 }, 14.8)
    .to(shot, { ...pick(END, ...CAMERA), duration: 4, ease: 'power2.inOut' }, 15.4)
    .to(shot, { letter: END.letter, duration: 1.5 }, 15.4)
    .to(shot, { ...pick(END, 'fog', 'snow', 'torches', 'candle', 'embers', 'dark'), duration: 3.4 }, 15.8)
    .fromTo(ui.menu, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 1 }, 19)
}

// Three seconds, for visitors who have seen the full version
function shortIntro(timeline, shot, ui) {
  Object.assign(shot, START, { camX: 0, camY: 3, camZ: 2.6, lookX: 0, lookY: 0, lookZ: 0, candle: 0.6, crack: 1, debris: 1, unroll: 1, letter: 0 })
  timeline.to(shot, { ...END, duration: 2.8, ease: 'power2.out' }, 0)
  const last = strikeName(timeline, ui, 0.3, 0.06, 0.08)
  timeline
    .fromTo(ui.veil, { opacity: 0 }, { opacity: 1, duration: 1.5 }, 0)
    .fromTo(ui.subtitle, { opacity: 0 }, { opacity: 1, duration: 0.6 }, last + 0.1)
    .fromTo(ui.menu, { opacity: 0 }, { opacity: 1, duration: 0.7 }, 2.3)
}

// Plays the opening. `ui` holds the DOM parts: words, subtitle, menu, veil, stage, and burst(letter) for the sparks.
// The returned function jumps to the end state from any moment. It is safe to call it more than once.
export function playIntro(shot, ui, { short, onEnd }) {
  const parts = [...ui.words.flatMap((word) => [...word.children]), ui.subtitle, ui.menu, ui.veil, ui.stage]
  const timeline = gsap.timeline({ onComplete: () => finish() })
  const build = short ? shortIntro : fullIntro
  build(timeline, shot, ui)

  const stop = () => {
    timeline.kill()
    // Without inline styles the page is in its finished state
    gsap.set(parts, { clearProps: 'all' })
    Object.assign(shot, END)
  }
  const finish = ({ skipped = false } = {}) => {
    if (skipped) stopSfx()
    stop()
    onEnd()
  }
  return { finish, stop }
}
