import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import realm, { getBattle, getKingdom, getProjects } from '../lib/content.js'
import { useGame } from '../store/useGame.js'
import BattleRow from '../ui/BattleRow.jsx'
import Education from '../ui/Education.jsx'
import ProjectEntry from '../ui/ProjectEntry.jsx'
import NotFound from './NotFound.jsx'
import page from './page.module.css'

export default function Kingdom() {
  const kingdom = getKingdom(useParams().id)
  const visitKingdom = useGame((state) => state.visitKingdom)
  useEffect(() => {
    if (kingdom) visitKingdom(kingdom.id)
  }, [kingdom, visitKingdom])

  if (!kingdom) return <NotFound />
  const projects = getProjects(kingdom.projects)

  return (
    <div className={page.section}>
      <title>{`${kingdom.plain} | ${realm.name}`}</title>
      <Link className={page.back} to="/realm">
        Back to the map
      </Link>
      <h1>{kingdom.name}</h1>
      <p className={page.lore}>{kingdom.lore}</p>

      {kingdom.origin && (
        <>
          <Education />
          <p className={page.more}>
            <Link to="/council">More about me</Link>
          </p>
        </>
      )}

      {projects.length > 0 && (
        <section>
          <h2>{kingdom.plain}</h2>
          {projects.map((project) => (
            <ProjectEntry key={project.slug} project={project} detailed={projects.length === 1} />
          ))}
        </section>
      )}

      {kingdom.publications.length > 0 && (
        <section>
          <h2>Research</h2>
          <ul className={page.rows}>
            {kingdom.publications.map((id) => (
              <BattleRow key={id} battle={getBattle(id)} />
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
