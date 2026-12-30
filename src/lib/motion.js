import gsap from 'gsap'
import { useLayoutEffect } from 'react'
import { useGame } from '../store/useGame.js'

// From the system, or from the switch in the settings. Prerendered pages are still.
export const prefersReducedMotion = () =>
  typeof window === 'undefined' || useGame.getState().reducedMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches

// A normal click that should open in this tab, not ctrl-click and the like
export const isPlainClick = (event) => event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey

// Runs a GSAP animation inside `scope` when the component mounts, and undoes it on unmount.
// With reduced motion nothing runs, so components must look finished without it.
export function useEntrance(scope, enabled, animate) {
  useLayoutEffect(() => {
    if (!enabled || prefersReducedMotion()) return undefined
    const context = gsap.context(() => animate(gsap), scope)
    return () => context.revert()
    // The entrance plays once per mount. Change the component's key to replay it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}
