import { Link } from 'react-router-dom'
import realm from '../lib/content.js'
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

const hills = [
  [120, 110], [165, 95], [210, 118], [345, 80], [640, 75], [690, 100], [860, 105], [910, 130], [90, 330], [135, 350],
  [880, 340], [925, 365], [640, 430], [900, 540], [100, 540], [320, 560],
]

export default function RealmMap() {
  return (
    <nav className={styles.map} aria-label="Map of the realm">
      <svg className={styles.land} viewBox="0 0 1000 620" preserveAspectRatio="none" aria-hidden="true">
        <g fill="none" stroke="#2A2118" strokeLinecap="round" strokeLinejoin="round">
          <path d="M55 70Q170 25 330 48T640 35T940 80Q975 210 945 330T935 550Q760 595 610 580T300 590T60 545Q30 400 58 290T55 70z" strokeWidth="3" opacity=".7" />
          <path d="M45 60Q170 13 330 36T645 23T952 70Q988 210 957 330T946 562Q760 607 610 592T300 602T48 556Q17 400 46 290T45 60z" opacity=".35" />
          <path d="M356 51Q400 160 335 235T390 380T350 480T400 580" stroke="#4d6675" strokeWidth="11" strokeLinecap="butt" opacity=".55" />
          <g opacity=".45" strokeDasharray="3 10" strokeWidth="3">
            <path d="M500 310L220 175M500 310L570 118M500 310L790 190M500 310L780 450M500 310L200 425M500 310L470 502" />
          </g>
          <g opacity=".4" strokeWidth="2">
            {hills.map(([x, y]) => (
              <path key={`${x}-${y}`} d={`M${x - 22} ${y + 16}L${x} ${y - 18}L${x + 22} ${y + 16}M${x} ${y - 18}l5 16-6 8`} />
            ))}
          </g>
        </g>
      </svg>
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
