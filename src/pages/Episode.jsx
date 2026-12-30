import { useEffect } from 'react'
import { Link, Navigate, useOutletContext, useParams } from 'react-router-dom'
import { getProject } from '../lib/content.js'
import { getEpisode } from '../lib/episodes.js'
import { hasReadme } from '../lib/readmes.js'
import { roman } from '../lib/roman.js'
import { useSmoothScroll } from '../lib/usePageMotion.js'
import { useGame } from '../store/useGame.js'
import IronButton from '../ui/IronButton.jsx'
import NextEpisode from '../ui/NextEpisode.jsx'
import Readme from '../ui/Readme.jsx'
import Vista from '../ui/Vista.jsx'
import NotFound from './NotFound.jsx'
import styles from './season.module.css'

export default function EpisodePage() {
  const { id, slug } = useParams()
  const found = getEpisode(id, slug)
  if (!found) return <NotFound />
  if (found.episode.kind === 'paper') return <Navigate to={found.episode.link} replace />
  // A new key starts the countdown, the README and the scrolling from the beginning
  return <Episode key={`${id}/${slug}`} {...found} />
}

// Every part has its story name and a plain one. A part without facts is left out.
function Part({ name, plain, children }) {
  return (
    <section className={styles.part}>
      <h2>
        {name} <span>{plain}</span>
      </h2>
      <div>{children}</div>
    </section>
  )
}

function Episode({ kingdom, episode, next, total }) {
  const { leave } = useOutletContext()
  const visitKingdom = useGame((state) => state.visitKingdom)
  const watchEpisode = useGame((state) => state.watchEpisode)
  useEffect(() => {
    visitKingdom(kingdom.id)
    watchEpisode(episode.watchedId)
  }, [kingdom, episode.watchedId, visitKingdom, watchEpisode])
  useSmoothScroll(episode.link)

  const { title, oneLiner, meta, problem, approach, result, highlights, role, period, stack, links, note } = episode
  const { repo } = getProject(episode.ref)

  return (
    <article>
      <Vista kingdom={kingdom} seed={episode.slug} small>
        <Link className={styles.back} to={`/kingdom/${kingdom.id}`}>
          All episodes of {kingdom.name}
        </Link>
        <p className={styles.label}>{`Season ${roman(kingdom.season)} · Episode ${episode.number} of ${total}`}</p>
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.lore}>{oneLiner}</p>
        {meta.length > 0 && <p className={styles.meta}>{meta.join(' · ')}</p>}
      </Vista>

      <div className={styles.body}>
        {problem && (
          <Part name="The Quest" plain="Problem">
            <p>{problem}</p>
          </Part>
        )}
        {approach && (
          <Part name="The Strategy" plain="Approach">
            <p>{approach}</p>
          </Part>
        )}
        {(result || highlights.length > 0) && (
          <Part name="The Outcome" plain={result ? 'Results' : 'Highlights'}>
            {result && <p>{result}</p>}
            {highlights.length > 0 && (
              <ul>
                {highlights.map((text) => (
                  <li key={text}>{text}</li>
                ))}
              </ul>
            )}
          </Part>
        )}
        {(role || period) && (
          <Part name="The Fellowship" plain="Role and team">
            {role && <p>{role}</p>}
            {period && <p>{period}</p>}
          </Part>
        )}
        {stack.length > 0 && (
          <Part name="The Armory" plain="Built with">
            <p>{stack.join(', ')}</p>
          </Part>
        )}
        {links.length > 0 && (
          <Part name="The Relics" plain="Links">
            <div className={styles.links}>
              {links.map(({ label, url }) => (
                <IronButton key={url} href={url} aria-label={`${label}: ${title}`}>
                  {label}
                </IronButton>
              ))}
            </div>
            {note && <p>{note}</p>}
          </Part>
        )}
        {repo && hasReadme(repo) && <Readme repo={repo} />}
        {next ? (
          <NextEpisode episode={next} kingdom={kingdom} />
        ) : (
          <aside className={styles.end}>
            <h2>The season ends here</h2>
            <p>{`That was the last episode of ${kingdom.name}.`}</p>
            <IronButton to="/realm" onClick={leave}>
              Back to the war table
            </IronButton>
          </aside>
        )}
      </div>
    </article>
  )
}
