import { lazy, Suspense } from 'react'
import { detectQuality } from '../lib/capability.js'
import realm from '../lib/content.js'
import { useGame } from '../store/useGame.js'
import IronButton from '../ui/IronButton.jsx'
import RealmMap from '../ui/RealmMap.jsx'
import SceneBoundary from '../ui/SceneBoundary.jsx'
import styles from './Realm.module.css'

const RealmScene = lazy(() => import('../scenes/RealmScene.jsx'))

export default function Realm() {
  const quality = useGame((state) => state.quality)
  const setQuality = useGame((state) => state.setQuality)
  const flat = quality === '2d'

  // Someone who asks for 3D on a device that defaults to 2D gets the lightest version
  const switchMap = () => {
    const detected = detectQuality()
    setQuality(!flat ? '2d' : detected === '2d' ? 'low' : detected)
  }

  return (
    <div className={styles.realm}>
      <title>{`The realm | ${realm.name}`}</title>
      <h1>The realm</h1>
      <p className={styles.lore}>{realm.lore}</p>
      {flat ? (
        <RealmMap />
      ) : (
        <SceneBoundary fallback={<RealmMap />}>
          <Suspense fallback={<p className={styles.loading} role="status">Unrolling the map</p>}>
            <RealmScene kingdoms={realm.kingdoms} quality={quality} />
          </Suspense>
        </SceneBoundary>
      )}
      <div className={styles.toggle}>
        <IronButton onClick={switchMap}>
          {flat ? 'Show the 3D map' : 'Show the parchment map'}
        </IronButton>
      </div>
    </div>
  )
}
