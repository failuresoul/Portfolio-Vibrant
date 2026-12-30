import realm from '../lib/content.js'
import { useGame } from '../store/useGame.js'
import styles from './Minimap.module.css'
import RealmLand from './RealmLand.jsx'

// A compass with the realm on it. The scene sets --x, --y and --turn on the node in `ref`.
export default function Minimap({ ref, selected }) {
  const visited = useGame((state) => state.visitedKingdoms)
  return (
    <div className={styles.compass} ref={ref} aria-hidden="true">
      <div className={styles.dial}>
        <span className={styles.north}>N</span>
      </div>
      <div className={styles.map}>
        <RealmLand className={styles.land} />
        {realm.kingdoms.map(({ id, position: { x, y } }) => (
          <i
            key={id}
            className={`${styles.dot} ${visited.includes(id) ? styles.lit : ''} ${id === selected ? styles.selected : ''}`}
            style={{ left: `${x}%`, top: `${y}%` }}
          />
        ))}
        <b className={styles.you} />
      </div>
    </div>
  )
}
