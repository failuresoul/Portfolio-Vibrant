import { Link } from 'react-router-dom'
import ProjectLinks from './ProjectLinks.jsx'
import styles from './ProjectEntry.module.css'

export default function ProjectEntry({ project, detailed = false }) {
  const { slug, title, oneLiner, role, period, stack, highlights } = project
  return (
    <article className={styles.entry}>
      <div>
        <h3>
          <Link to={`/works/${slug}`}>{title}</Link>
        </h3>
        <p className={styles.meta}>{[role, period].filter(Boolean).join(', ')}</p>
      </div>
      <div>
        <p>{oneLiner}</p>
        {detailed && (
          <ul className={styles.points}>
            {highlights.map((text) => (
              <li key={text}>{text}</li>
            ))}
          </ul>
        )}
        <p className={styles.stack}>{stack.join(', ')}</p>
        <ProjectLinks project={project} />
      </div>
    </article>
  )
}
