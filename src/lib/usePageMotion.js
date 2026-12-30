import { useEffect } from 'react'
import { prefersReducedMotion } from './motion.js'

// Smooth wheel scrolling for the story pages. Pass the path as `key`: a new page starts with a fresh instance.
export function useSmoothScroll(key) {
  useEffect(() => {
    if (prefersReducedMotion()) return undefined
    let live = true
    let lenis = null
    import('lenis').then(({ default: Lenis }) => {
      if (live) lenis = new Lenis({ autoRaf: true, lerp: 0.12, prevent: (node) => Boolean(node.closest('dialog')) })
    })
    return () => {
      live = false
      lenis?.destroy()
    }
  }, [key])
}

// Keeps --scroll on the element at the scroll position in pixels, for parallax layers
export function useParallax(ref) {
  useEffect(() => {
    if (prefersReducedMotion()) return undefined
    const update = () => ref.current?.style.setProperty('--scroll', Math.min(window.scrollY, window.innerHeight))
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [ref])
}
