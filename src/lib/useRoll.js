import { useEffect, useState } from 'react'
import { prefersReducedMotion } from './motion.js'

const SPEED = 46 // pixels per second

// Scrolls the page slowly like end credits. Any input from the visitor stops it.
export function useRoll() {
  const [rolling, setRolling] = useState(() => !prefersReducedMotion())
  useEffect(() => {
    if (!rolling) return undefined
    let last = performance.now()
    let position = window.scrollY
    let frame = 0
    const step = (now) => {
      position += (Math.min(now - last, 100) / 1000) * SPEED
      last = now
      window.scrollTo(0, position)
      if (window.scrollY + window.innerHeight >= document.querySelector('[data-credits-end]').getBoundingClientRect().bottom + window.scrollY) setRolling(false)
      else frame = requestAnimationFrame(step)
    }
    const stop = () => setRolling(false)
    const start = setTimeout(() => {
      last = performance.now()
      frame = requestAnimationFrame(step)
    }, 1800)
    const events = ['wheel', 'touchstart', 'keydown', 'mousedown']
    for (const name of events) window.addEventListener(name, stop, { passive: true })
    return () => {
      clearTimeout(start)
      cancelAnimationFrame(frame)
      for (const name of events) window.removeEventListener(name, stop)
    }
  }, [rolling])
  return [rolling, setRolling]
}
