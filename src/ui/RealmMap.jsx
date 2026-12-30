import { Link } from 'react-router-dom'
import realm from '../lib/content.js'
import RealmLand from './RealmLand.jsx'
import styles from './RealmMap.module.css'

const icons = {
  forge: 'M8 34h32v-6h8q-2 9-12 10v6h6v6H14v-6h6v-6Q10 38 8 34zM24 24q-6-8 2-16 0 6 5 8t1 8z',
  keep: 'M12 50V16h6v5h6v-5h8v5h6v-5h6v34H33V39a5 5 0 0 0-10 0v11z',
  spring: 'M28 6q14 18 14 28a14 14 0 0 1-28 0Q14 24 28 6zM8 50h40v3H8z',
  scales: 'M26 8h4v6h16l6 16a8 8 0 0 1-16 0l5-12H30v28h10v5H16v-5h10V18H15l5 12a8 8 0 0 1-16 0l6-16h16z',
  wall: 'M6 20h8v6h6v-6h8v6h6v-6h8v6h8v24H6z',
  banner: 'M12 6h4v46h-4zM18 8h28l-8 10 8 10H18z',
  leaf: 'M48 8Q10 8 10 34q0 6 3 9L8 50l4 3 5-6q31 6 31-39zM19 39q6-14 18-20-10 8-18 20z',
}

export default function RealmMap() {
  return (
    <nav className={styles.map} aria-label="Map of the realm">
      <RealmLand className={styles.land} />
      <ul>
        {realm.kingdoms.map(({ id, name, plain, icon, capital, position: { x, y } }) => (
          <li key={id} style={{ left: `${x}%`, top: `${y}%` }}>
            <Link className={capital ? styles.capital : styles.place} to={`/kingdom/${id}`}>
              <svg viewBox="0 0 56 56" aria-hidden="true">
                <path d={icons[icon]} fillRule="evenodd" />
              </svg>
              <strong>{name}</strong>
              <span>{plain}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
