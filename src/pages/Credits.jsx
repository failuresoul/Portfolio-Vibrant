import { lazy, Suspense } from 'react'
import { Link } from 'react-router-dom'
import { groups, tools } from 'virtual:assets'
import realm from '../lib/content.js'
import { prefersReducedMotion } from '../lib/motion.js'
import { useRoll } from '../lib/useRoll.js'
import { useGame } from '../store/useGame.js'
import IronButton from '../ui/IronButton.jsx'
import SceneBoundary from '../ui/SceneBoundary.jsx'
import TitleStill from '../ui/TitleStill.jsx'
import styles from './Credits.module.css'

const CreditsScene = lazy(() => import('../scenes/realm/CreditsScene.jsx'))
const { supervisors } = realm.credits
// Papers with their co-authors, and the projects that were not made alone
const papers = realm.battles.map((battle) => ({ ...battle, others: battle.authors.filter((name) => name !== realm.name) })).filter(({ others }) => others.length > 0)
const teams = realm.projects.filter(({ role }) => /team/i.test(role ?? ''))

const Group = ({ title, children }) => (
  <section>
    <h2>{title}</h2>
    {children}
  </section>
)

export default function Credits() {
  const quality = useGame((state) => state.quality)
  const visited = useGame((state) => state.visitedKingdoms)
  const [rolling, setRolling] = useRoll()
  const still = quality === '2d' || prefersReducedMotion()

  return (
    <div className={styles.credits}>
      <div className={styles.view}>
        <TitleStill />
        {!still && (
          <SceneBoundary fallback={null}>
            <Suspense fallback={null}>
              <CreditsScene className={styles.scene} kingdoms={realm.kingdoms} quality={quality} visited={visited} />
            </Suspense>
          </SceneBoundary>
        )}
      </div>

      <div className={styles.roll}>
        <h1>{realm.title}</h1>
        <Group title="Written and researched by">
          <p className={styles.name}>{realm.name}</p>
        </Group>
        {supervisors.length > 0 && (
          <Group title="Supervisors">
            {supervisors.map((name) => (
              <p key={name}>{name}</p>
            ))}
          </Group>
        )}
        {papers.length > 0 && (
          <Group title="Co-authors">
            {papers.map(({ id, title, link, others }) => (
              <div key={id} className={styles.entry}>
                <Link to={link}>{title}</Link>
                {others.map((name) => (
                  <p key={name} className={styles.name}>
                    {name}
                  </p>
                ))}
              </div>
            ))}
          </Group>
        )}
        <Group title="Built with teams">
          {teams.map(({ slug, title, link, role }) => (
            <div key={slug} className={styles.entry}>
              <Link to={link}>{title}</Link>
              <p>{role}</p>
            </div>
          ))}
        </Group>
        <Group title="This site is made with">
          <p>{tools.join(', ')}</p>
        </Group>
        {groups.map(({ title, items }) => (
          <Group key={title} title={title}>
            {items.map(({ asset, license, url, by }) => (
              <div key={asset} className={styles.entry}>
                <p>{by ? `${asset}, by ${by}` : asset}</p>
                <p className={styles.license}>
                  {license}
                  {url && (
                    <>
                      {', '}
                      <a href={url} aria-label={`Source of ${asset}`}>
                        source
                      </a>
                    </>
                  )}
                </p>
              </div>
            ))}
          </Group>
        ))}
        <section className={styles.end} data-credits-end>
          <h2>Thank you for journeying</h2>
          <div className={styles.buttons}>
            <IronButton href={realm.cv}>CV (PDF)</IronButton>
            <IronButton href={realm.simpleVersion}>Simple version</IronButton>
            <IronButton to="/council#raven-post">Send a raven</IronButton>
          </div>
        </section>
      </div>
      {!prefersReducedMotion() && (
        // Its own mouse press must not stop the roll first and start it again with the click
        <button className={styles.pause} type="button" onMouseDown={(event) => event.stopPropagation()} onClick={() => setRolling(!rolling)}>
          {rolling ? 'Pause' : 'Roll the credits'}
        </button>
      )}
    </div>
  )
}
