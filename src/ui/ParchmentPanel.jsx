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
    // Window and sheet move against each other, which the graphics card can do without painting the sheet again.
    // The shadow would force that too, so it comes back at the end.
    const options = { duration: 1.1, ease: 'power2.inOut', clearProps: 'transform' }
    const height = panel.current.offsetHeight
    gsap
      .timeline()
      .set(roll.current, { autoAlpha: 1 })
      .set(panel.current, { filter: 'none' }, 0)
      .set(reveal.current, { overflow: 'hidden' }, 0)
      .fromTo(reveal.current, { yPercent: -100 }, { ...options, yPercent: 0 }, 0)
      .fromTo(reveal.current.firstChild, { yPercent: 100 }, { ...options, yPercent: 0 }, 0)
      .fromTo(roll.current, { y: 0, scaleY: 1.5 }, { ...options, y: height, scaleY: 0.6, clearProps: '' }, 0)
      .to(roll.current, { autoAlpha: 0, duration: 0.25 })
      .set([panel.current, reveal.current], { clearProps: 'filter,overflow' })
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
