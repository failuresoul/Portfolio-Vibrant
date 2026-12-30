import gsap from 'gsap'
import { useLayoutEffect } from 'react'

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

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
