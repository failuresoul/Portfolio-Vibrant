import { Link, useParams } from 'react-router-dom'
import About from '../components/About.jsx'
import ProjectEntry from '../components/ProjectEntry.jsx'
import { getKingdom, getProjects, getPublications, resume } from '../content.js'
import NotFound from './NotFound.jsx'
import page from './page.module.css'

export default function Kingdom() {
  const kingdom = getKingdom(useParams().id)
  if (!kingdom) return <NotFound />
  const projects = getProjects(kingdom.projects)
  const publications = getPublications(kingdom.publications)

  return (
    <div className={page.section}>
      <title>{`${kingdom.plain} | ${resume.name}`}</title>
      <Link className={page.back} to="/#realm">
        Back to the map
      </Link>
      <h1>{kingdom.name}</h1>
      <p className={page.lore}>{kingdom.lore}</p>

      {kingdom.id === 'scholars-keep' && <About />}

      {projects.length > 0 && (
        <section>
          <h2>{kingdom.plain}</h2>
          {projects.map((project) => (
            <ProjectEntry key={project.slug} project={project} detailed={projects.length === 1} />
          ))}
        </section>
      )}

      {publications.length > 0 && (
        <section>
          <h2>Research</h2>
          <ul className={page.rows}>
            {publications.map(({ id, title, authors, venue, year, status, summary }) => (
              <li key={id}>
                <strong>{title}</strong>
                {authors.length > 0 && <p>{authors.join(', ')}</p>}
                <span>{[status, venue, !venue?.includes(year) && year].filter(Boolean).join(', ')}</span>
                {summary && <p>{summary}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
