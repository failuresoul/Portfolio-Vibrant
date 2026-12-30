import RealmLand from './RealmLand.jsx'
import styles from './TitleStill.module.css'

// The realm map under fog, by torchlight. The title screen for reduced motion and 2D, and the backdrop until 3D is ready.
export default function TitleStill() {
  return (
    <div className={styles.still} aria-hidden="true">
      <div className={styles.table}>
        <RealmLand className={styles.land} />
      </div>
      <div className={styles.fog} />
    </div>
  )
}
