import { useOutletContext } from 'react-router-dom'
import realm from '../lib/content.js'
import Halls from '../ui/Halls.jsx'
import IronButton from '../ui/IronButton.jsx'
import RealmMap from '../ui/RealmMap.jsx'
import styles from './Realm.module.css'

// In 3D the map itself is part of RealmStage, so only the title is left here
export default function Realm() {
  const { flat, showTable } = useOutletContext()
  return (
    <div className={flat ? styles.realm : styles.hidden}>
      <h1>The realm</h1>
      {flat && (
        <>
          <p className={styles.lore}>{realm.lore}</p>
          <RealmMap />
          <Halls className={styles.halls} />
          <div className={styles.toggle}>
            <IronButton onClick={showTable}>Show the 3D map</IronButton>
          </div>
        </>
      )}
    </div>
  )
}
