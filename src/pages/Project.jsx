import { Link, useParams } from 'react-router-dom'
import ProjectLinks from '../components/ProjectLinks.jsx'
import { getKingdomOf, getProject, resume } from '../content.js'
import NotFound from './NotFound.jsx'
import page from './page.module.css'

const parts = [
  ['problem', 'Problem'],
  ['approach', 'How it works'],
  ['result', 'Result'],
]

export default function Project() {
  const project = getProject(useParams().slug)
  if (!project) return <NotFound />
  const kingdom = getKingdomOf(project.slug)
  const facts = [
    ['Role', project.role],
    ['Dates', project.period],
    ['Built with', project.stack.join(', ')],
  ].filter(([, value]) => value)

  return (
    <article className={page.section}>
      <title>{`${project.title} | ${resume.name}`}</title>
      <Link className={page.back} to={`/realm/${kingdom.id}`}>
        Back to {kingdom.name}
      </Link>
      <h1>{project.title}</h1>
      <p className={page.lore}>{project.oneLiner}</p>
      <ProjectLinks project={project} />
      <dl className={page.facts}>
        {facts.map(([label, value]) => (
          <div key={label} style={{ display: 'contents' }}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {parts.map(
        ([key, heading]) =>
          project[key] && (
            <section key={key} className={page.text}>
              <h2>{heading}</h2>
              <p>{project[key]}</p>
            </section>
          ),
      )}
      <section className={page.text}>
        <h2>Highlights</h2>
        <ul className={page.rows}>
          {project.highlights.map((text) => (
            <li key={text}>{text}</li>
          ))}
        </ul>
      </section>
    </article>
  )
}
