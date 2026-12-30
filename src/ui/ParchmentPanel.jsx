import { useEffect, useMemo, useRef } from 'react'
import { play } from '../audio/sound.js'
import { useEntrance } from '../lib/motion.js'
import { tornEdge } from '../lib/tornEdge.js'
import styles from './ParchmentPanel.module.css'

// `unroll` plays the opening animation on mount. `seed` changes the torn edge.
export default function ParchmentPanel({ children, unroll = false, seed = 1, className = '' }) {
  const panel = useRef(null)
  const reveal = useRef(null)
  const roll = useRef(null)
  const clipPath = useMemo(() => tornEdge(seed), [seed])

  useEntrance(panel, unroll, (gsap) => {
    const options = { duration: 1.1, ease: 'power2.inOut' }
    gsap
      .timeline()
      .set(roll.current, { autoAlpha: 1 })
      .fromTo(reveal.current, { clipPath: 'inset(0% 0% 100% 0%)' }, { ...options, clipPath: 'inset(0% 0% 0% 0%)', clearProps: 'clipPath' }, 0)
      .fromTo(roll.current, { top: '0%', scaleY: 1.5 }, { ...options, top: '100%', scaleY: 0.6 }, 0)
      .to(roll.current, { autoAlpha: 0, duration: 0.25 })
  })
  useEffect(() => {
    if (unroll) play('parchment')
  }, [unroll])

  return (
    <div className={`${styles.panel} ${className}`} ref={panel}>
      <div ref={reveal}>
        <div className={styles.sheet} style={{ clipPath }}>
          {children}
        </div>
      </div>
      <div className={styles.roll} ref={roll} aria-hidden="true" />
    </div>
  )
}
