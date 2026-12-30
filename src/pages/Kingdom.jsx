import { useEffect } from 'react'
import { Link, useOutletContext, useParams } from 'react-router-dom'
import realm, { getKingdom } from '../lib/content.js'
import { getEpisodes } from '../lib/episodes.js'
import { kingdomRecap } from '../lib/recap.js'
import { roman } from '../lib/roman.js'
import { useSmoothScroll } from '../lib/usePageMotion.js'
import { useGame } from '../store/useGame.js'
import BannerTitle from '../ui/BannerTitle.jsx'
import Education from '../ui/Education.jsx'
import EpisodeCard from '../ui/EpisodeCard.jsx'
import Vista from '../ui/Vista.jsx'
import NotFound from './NotFound.jsx'
import styles from './season.module.css'

export default function Kingdom() {
  const { id } = useParams()
  const kingdom = getKingdom(id)
  return kingdom ? <Season key={id} kingdom={kingdom} /> : <NotFound />
}

function Season({ kingdom }) {
  const { leave } = useOutletContext()
  const visitKingdom = useGame((state) => state.visitKingdom)
  const watched = useGame((state) => state.watchedEpisodes)
  useEffect(() => visitKingdom(kingdom.id), [kingdom, visitKingdom])
  useSmoothScroll(kingdom.id)

  const episodes = getEpisodes(kingdom)
  const seen = episodes.filter(({ watchedId }) => watched.includes(watchedId)).length

  return (
    <>
      <Vista kingdom={kingdom}>
        <Link className={styles.back} to="/realm" onClick={leave}>
          Back to the war table
        </Link>
        <p className={styles.label}>{`Season ${roman(kingdom.season)} · ${kingdom.plain}`}</p>
        <div className={styles.banner}>
          <BannerTitle as="h1">{kingdom.name}</BannerTitle>
        </div>
        <p className={styles.lore}>{kingdom.lore}</p>
      </Vista>

      <div className={styles.body}>
        <section className={styles.recap}>
          <h2>Previously in the realm…</h2>
          {kingdomRecap(kingdom, realm).map((line) => (
            <p key={line}>{line}</p>
          ))}
        </section>

        {kingdom.origin && (
          <div className={styles.origin}>
            <Education />
            <p>
              <Link to="/council">More about me</Link>
            </p>
          </div>
        )}

        {episodes.length > 0 && (
          <section>
            <div className={styles.head}>
              <h2>Episodes</h2>
              <p>{`${seen} of ${episodes.length} watched`}</p>
            </div>
            <ol className={styles.episodes}>
              {episodes.map((episode) => (
                <EpisodeCard key={episode.slug} episode={episode} kingdom={kingdom} watched={watched.includes(episode.watchedId)} />
              ))}
            </ol>
          </section>
        )}
      </div>
    </>
  )
}
