import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import realm, { getBattle, getProject } from '../lib/content.js'
import { getEpisode } from '../lib/episodes.js'
import { roman } from '../lib/roman.js'
import { useSmoothScroll } from '../lib/usePageMotion.js'
import { warStatus } from '../lib/warStatus.js'
import { useGame } from '../store/useGame.js'
import BannerTitle from '../ui/BannerTitle.jsx'
import IronButton from '../ui/IronButton.jsx'
import NextEpisode from '../ui/NextEpisode.jsx'
import ParchmentPanel from '../ui/ParchmentPanel.jsx'
import Vista from '../ui/Vista.jsx'
import WarSeal from '../ui/WarSeal.jsx'
import styles from './Battle.module.css'
import NotFound from './NotFound.jsx'
import season from './season.module.css'

export default function BattlePage() {
  const battle = getBattle(useParams().id)
  if (!battle) return <NotFound />
  return <Battle key={battle.id} battle={battle} found={getEpisode(battle.kingdom, battle.episode)} />
}

const Fact = ({ label, children }) =>
  children ? (
    <div>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  ) : null

function Battle({ battle, found: { kingdom, episode, next, total } }) {
  const { visitKingdom, watchEpisode } = useGame.getState()
  useEffect(() => {
    visitKingdom(kingdom.id)
    watchEpisode(episode.watchedId)
  }, [kingdom, episode.watchedId, visitKingdom, watchEpisode])
  useSmoothScroll(battle.id)

  // The problem and the method come from the project behind the paper, if there is one
  const project = battle.project && getProject(battle.project)
  const status = warStatus(battle.status)

  return (
    <article>
      <Vista kingdom={kingdom} seed={battle.id} small>
        <Link className={season.back} to={`/kingdom/${kingdom.id}`}>
          All episodes of {kingdom.name}
        </Link>
        <p className={season.label}>{`Season ${roman(kingdom.season)} · Episode ${episode.number} of ${total} · Battle`}</p>
        <div className={styles.banner}>
          <BannerTitle as="h1">{battle.title}</BannerTitle>
        </div>
      </Vista>

      <div className={season.body}>
        {project && (
          <div className={styles.field}>
            <section className={styles.foe}>
              <h2>
                The foe <span>Research problem</span>
              </h2>
              <p>{project.problem}</p>
            </section>
            <svg className={styles.swords} viewBox="0 0 100 100" aria-hidden="true">
              <path d="M14 8l8 2 54 60 8-6 6 6-9 8 9 10-5 5-10-9-8 9-6-6 6-8L10 20zM86 8l-8 2-54 60-8-6-6 6 9 8-9 10 5 5 10-9 8 9 6-6-6-8 57-59z" />
            </svg>
            <section className={styles.forces}>
              <h2>
                Our forces <span>Method</span>
              </h2>
              <p>{project.approach}</p>
            </section>
          </div>
        )}

        <ParchmentPanel seed={battle.id.length}>
          <div className={styles.report}>
            <h2>Battle report</h2>
            {status && <WarSeal status={status} />}
            {battle.summary && <p className={styles.summary}>{battle.summary}</p>}
            {project?.result && (
              <section>
                <h3>Results</h3>
                <p>{project.result}</p>
              </section>
            )}
            <dl>
              <Fact label="Venue">{battle.venue}</Fact>
              <Fact label="Year">{battle.year}</Fact>
              <Fact label="Authors">
                {battle.authors.length > 0 &&
                  battle.authors.map((name, i) => (
                    <span key={name}>
                      {i > 0 && ', '}
                      {name === realm.name ? <mark>{name}</mark> : name}
                    </span>
                  ))}
              </Fact>
              <Fact label="Topics">{battle.tags.join(', ')}</Fact>
            </dl>
            {(episode.links.length > 0 || project) && (
              <div className={styles.links}>
                {episode.links.map(({ label, url }) => (
                  <IronButton key={url} href={url} aria-label={`${label}: ${battle.title}`}>
                    {label}
                  </IronButton>
                ))}
                {project && <IronButton to={project.link}>{`Project: ${project.title}`}</IronButton>}
              </div>
            )}
          </div>
        </ParchmentPanel>

        {next && <NextEpisode episode={next} kingdom={kingdom} />}
      </div>
    </article>
  )
}
