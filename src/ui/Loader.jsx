import { useEffect, useState } from 'react'
import realm from '../lib/content.js'
import styles from './Loader.module.css'

// The flame in the lantern grows with the progress, from 0 to 1
export default function Loader({ progress, leaving }) {
  const [line, setLine] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => setLine((value) => (value + 1) % realm.loadingLines.length), 1900)
    return () => clearInterval(timer)
  }, [])

  return (
    <div
      className={`${styles.loader} ${leaving ? styles.leaving : ''}`}
      role="progressbar"
      aria-label="Loading"
      aria-valuenow={Math.round(progress * 100)}
      aria-valuemin="0"
      aria-valuemax="100"
    >
      <svg viewBox="0 0 120 170" style={{ '--progress': progress }} aria-hidden="true">
        <circle className={styles.glow} cx="60" cy="100" r="58" />
        <path className={styles.flame} d="M60 62Q84 96 78 116A18 18 0 0 1 42 116Q36 96 60 62z" />
        <path className={styles.core} d="M60 88Q71 106 68 117A8 8 0 0 1 52 117Q49 106 60 88z" />
        <path className={styles.frame} d="M44 24a16 16 0 0 1 32 0M30 44h60M38 34h44l8 10H30zM34 44l-6 92h64l-6-92M24 136h72v10H24zM60 34V14" />
      </svg>
      <p key={line} className={styles.line} aria-hidden="true">
        {realm.loadingLines[line]}
      </p>
    </div>
  )
}
