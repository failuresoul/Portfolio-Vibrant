import { useMemo, useRef } from 'react'
import { KINGDOM_ICONS } from '../lib/icons.js'
import { hash, ridge } from '../lib/ridge.js'
import { useParallax } from '../lib/usePageMotion.js'
import Motes from './Motes.jsx'
import styles from './Vista.module.css'

// A landscape in the kingdom's color: sky, far mountains, its landmark, near hills. The layers move at different speeds.
export default function Vista({ kingdom, seed = kingdom.id, small = false, children }) {
  const vista = useRef(null)
  useParallax(vista)
  const [far, middle, near] = useMemo(() => {
    const value = hash(seed)
    return [
      ridge(value, { base: 0.42, rough: 0.55, steps: 9 }),
      ridge(value + 1, { base: 0.26, rough: 0.34, steps: 13 }),
      ridge(value + 2, { base: 0.12, rough: 0.16, steps: 20 }),
    ]
  }, [seed])

  return (
    <header className={`${styles.vista} ${small ? styles.small : ''}`} ref={vista} style={{ '--tint': kingdom.color }}>
      <div className={styles.art} aria-hidden="true">
        <svg className={styles.far} viewBox="0 0 1200 300" preserveAspectRatio="xMidYMax slice">
          <path d={far} />
        </svg>
        <svg className={styles.landmark} viewBox="0 0 56 56">
          <path d={KINGDOM_ICONS[kingdom.icon]} fillRule="evenodd" />
        </svg>
        <svg className={styles.middle} viewBox="0 0 1200 300" preserveAspectRatio="xMidYMax slice">
          <path d={middle} />
        </svg>
        <Motes icon={kingdom.icon} />
        <svg className={styles.near} viewBox="0 0 1200 300" preserveAspectRatio="xMidYMax slice">
          <path d={near} />
        </svg>
      </div>
      <div className={styles.content}>{children}</div>
    </header>
  )
}
