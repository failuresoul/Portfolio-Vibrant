import { Link } from 'react-router-dom'
import realm, { getKingdom, getProjects } from '../lib/content.js'
import ProjectEntry from '../ui/ProjectEntry.jsx'
import Sigil from '../ui/Sigil.jsx'
import page from './page.module.css'
import styles from './Title.module.css'

const forge = getKingdom('iron-forge')

export default function Title() {
  return (
    <>
      <title>{`${realm.name} | ${realm.title}`}</title>
      <section className={styles.hero}>
        <div className={styles.banner}>
          <Sigil />
        </div>
        <div>
          <h1>{realm.title}</h1>
          <p className={styles.name}>{realm.name}</p>
          <p className={styles.role}>{realm.role}</p>
          <p className={styles.intro}>{realm.intro}</p>
          <div className={styles.actions}>
            <Link className={styles.primary} to="/realm">
              Enter the realm
            </Link>
            <Link to="/kingdom/iron-forge">See my projects</Link>
          </div>
        </div>
      </section>

      <section className={page.section}>
        <h2>Forged and proven</h2>
        <p className={page.lead}>Three builds to look at first.</p>
        {getProjects(realm.flagships).map((project) => (
          <ProjectEntry key={project.slug} project={project} detailed />
        ))}
        <Link className={styles.more} to="/kingdom/iron-forge">
          All {forge.projects.length} projects in {forge.name}
        </Link>
      </section>
    </>
  )
}
