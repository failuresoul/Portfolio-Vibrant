import { useId, useMemo } from 'react'
import { hash, ridge } from '../lib/ridge.js'
import styles from './SigilArt.module.css'

const SHIELD = 'M0-52C16-46 30-44 42-44V4C42 30 22 46 0 56-22 46-42 30-42 4V-44C-30-44-16-46 0-52Z'
// Ways to divide a shield, one per episode in turn
const DIVISIONS = ['M0-60H50V60H0Z', 'M-50-60H50V50Z', 'M-50 30 0-14 50 30V60H-50Z', 'M0-60H50V0H-50V60H0Z', 'M-50-60H50V-18H-50Z', 'M-50-24H50V-4H-50ZM-50 18H50V38H-50Z']

const initials = (title) =>
  title.split(/[\s:]+/).filter((word) => /^[A-Z0-9]/.test(word)).slice(0, 2).map(([letter]) => letter).join('')

// The cover of an episode, drawn from its name: a coat of arms in front of the kingdom's hills
export default function SigilArt({ episode, kingdom }) {
  const id = useId()
  const { title, slug, number } = episode
  const [far, near] = useMemo(() => {
    const seed = hash(slug)
    return [ridge(seed, { width: 320, height: 180, base: 0.4, rough: 0.45, steps: 6 }), ridge(seed + 1, { width: 320, height: 180, base: 0.16, rough: 0.2, steps: 10 })]
  }, [slug])
  return (
    <svg className={styles.art} viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" style={{ '--tint': kingdom.color }} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
          <stop className={styles.top} />
          <stop className={styles.bottom} offset="1" />
        </linearGradient>
        <clipPath id={`${id}shield`}>
          <path d={SHIELD} />
        </clipPath>
      </defs>
      <rect width="320" height="180" fill={`url(#${id}sky)`} />
      <path className={styles.far} d={far} />
      <path className={styles.near} d={near} />
      <g transform="translate(160 88) scale(1.15)">
        <path className={styles.field} d={SHIELD} />
        <path className={styles.division} d={DIVISIONS[(number - 1) % DIVISIONS.length]} clipPath={`url(#${id}shield)`} />
        <path className={styles.rim} d={SHIELD} />
        <text className={styles.letters} y="14" textAnchor="middle">
          {initials(title)}
        </text>
      </g>
    </svg>
  )
}
