import { Link } from 'react-router-dom'
import ProjectEntry from '../components/ProjectEntry.jsx'
import RealmMap from '../components/RealmMap.jsx'
import Sigil from '../components/Sigil.jsx'
import { getKingdom, getProjects, realm, resume } from '../content.js'
import styles from './Home.module.css'
import page from './page.module.css'

const forge = getKingdom('iron-forge')

export default function Home() {
  return (
    <>
      <title>{`${resume.name} | ${realm.title}`}</title>
      <section className={styles.hero}>
        <div className={styles.banner}>
          <Sigil />
        </div>
        <div>
          <h1>{realm.title}</h1>
          <p className={styles.name}>{resume.name}</p>
          <p className={styles.role}>{realm.role}</p>
          <p className={styles.intro}>{realm.intro}</p>
          <div className={styles.actions}>
            <a className={styles.primary} href="#realm">
              Enter the realm
            </a>
            <Link to="/realm/iron-forge">See my projects</Link>
          </div>
        </div>
      </section>

      <section className={page.section}>
        <h2>Forged and proven</h2>
        <p className={page.lead}>Three builds to look at first.</p>
        {getProjects(realm.flagships).map((project) => (
          <ProjectEntry key={project.slug} project={project} detailed />
        ))}
        <Link className={styles.more} to="/realm/iron-forge">
          All {getProjects(forge.projects).length} projects in {forge.name}
        </Link>
      </section>

      <section className={styles.realm} id="realm">
        <h2>The realm</h2>
        <p className={page.lead}>{realm.lore}</p>
        <RealmMap />
      </section>
    </>
  )
}
