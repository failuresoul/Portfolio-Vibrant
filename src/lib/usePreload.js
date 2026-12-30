import { useEffect, useState } from 'react'
import { preloadSfx } from '../audio/sound.js'

const FONTS = ['600 1em Cinzel', '700 1em "Cinzel Decorative"', '400 1em "EB Garamond"', 'italic 400 1em "EB Garamond"', '600 1em "EB Garamond"']

// Loads the fonts and the given sounds, and returns how much is done, from 0 to 1. A file that fails counts as done.
export function usePreload(enabled, sounds) {
  const [done, setDone] = useState(0)
  const total = FONTS.length + sounds.length
  useEffect(() => {
    if (!enabled) return undefined
    let live = true
    const count = () => live && setDone((value) => value + 1)
    for (const task of [...FONTS.map((font) => document.fonts.load(font)), ...preloadSfx(sounds)]) task.then(count, count)
    return () => {
      live = false
      setDone(0)
    }
  }, [enabled, sounds])
  return Math.min(1, done / total)
}
