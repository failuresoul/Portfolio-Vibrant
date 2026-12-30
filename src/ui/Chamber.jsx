import { Link } from 'react-router-dom'
import realm from '../lib/content.js'
import { KINGDOM_ICONS } from '../lib/icons.js'
import styles from './Chamber.module.css'

const SEATS = realm.kingdoms.toSorted((a, b) => a.season - b.season)

// The round table from above, with one seat per kingdom. The seats are links.
export default function Chamber() {
  return (
    <nav className={styles.chamber} aria-label="Kingdoms at the table">
      <svg viewBox="0 0 400 400" aria-hidden="true">
        <circle cx="200" cy="200" r="196" fill="#1d1c1e" stroke="#37342f" strokeWidth="6" />
        <circle cx="200" cy="200" r="170" fill="none" stroke="#322f2b" strokeWidth="2" strokeDasharray="38 6" />
        <circle cx="200" cy="200" r="108" fill="#4a2f1a" stroke="#2a1a0d" strokeWidth="8" />
        <circle cx="200" cy="200" r="88" fill="none" stroke="#d9a441" strokeOpacity=".6" strokeWidth="2" />
        {SEATS.map(({ id }, i) => (
          <path key={id} d="M200 200V104" stroke="#2a1a0d" strokeWidth="1.5" transform={`rotate(${(i / SEATS.length) * 360 + 25.7} 200 200)`} />
        ))}
        <path d="M184 178a16 16 0 0 1 32 0M174 184h52M180 184l-8 50h56l-8-50M200 196q16 16 0 30-14-14 0-30" fill="#4a2f1a" stroke="#d9a441" strokeWidth="5" strokeLinejoin="round" />
      </svg>
      <ul>
        {SEATS.map(({ id, name, icon, color }, i) => {
          const angle = (i / SEATS.length) * Math.PI * 2
          return (
            <li key={id} style={{ left: `${50 + Math.sin(angle) * 37}%`, top: `${50 - Math.cos(angle) * 37}%` }}>
              <Link to={`/kingdom/${id}`} aria-label={name} title={name} style={{ '--tint': color }}>
                <svg viewBox="0 0 56 56" aria-hidden="true">
                  <path d={KINGDOM_ICONS[icon]} fillRule="evenodd" />
                </svg>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
