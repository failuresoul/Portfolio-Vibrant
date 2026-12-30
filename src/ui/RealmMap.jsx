import { Link } from 'react-router-dom'
import realm from '../lib/content.js'
import { KINGDOM_ICONS } from '../lib/icons.js'
import { useGame } from '../store/useGame.js'
import RealmLand from './RealmLand.jsx'
import styles from './RealmMap.module.css'

export default function RealmMap() {
  const visited = useGame((state) => state.visitedKingdoms)
  return (
    <nav className={styles.map} aria-label="Map of the realm">
      <RealmLand className={styles.land} />
      <ul>
        {realm.kingdoms.map(({ id, name, plain, icon, capital, position: { x, y } }) => (
          <li key={id} style={{ left: `${x}%`, top: `${y}%` }}>
            <Link className={capital ? styles.capital : styles.place} to={`/kingdom/${id}`}>
              <svg viewBox="0 0 56 56" aria-hidden="true">
                <path d={KINGDOM_ICONS[icon]} fillRule="evenodd" />
              </svg>
              <strong>{name}</strong>
              <span>{visited.includes(id) ? `${plain} (visited)` : plain}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
