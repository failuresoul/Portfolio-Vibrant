import { Link } from 'react-router-dom'
import realm from '../lib/content.js'
import page from './page.module.css'

export default function Armory() {
  return (
    <div className={page.section}>
      <title>{`Skills by project | ${realm.name}`}</title>
      <h1>The armory</h1>
      <p className={page.lore}>Tools I have used, and the projects I used them in.</p>
      {realm.armory.map(({ label, skills }) => (
        <section key={label}>
          <h2>{label}</h2>
          <dl className={page.facts}>
            {skills.map(({ name, projects }) => (
              <div key={name} style={{ display: 'contents' }}>
                <dt>{name}</dt>
                <dd>
                  {projects.map(({ slug, title }, i) => (
                    <span key={slug}>
                      {i > 0 && ', '}
                      <Link to={`/works/${slug}`}>{title}</Link>
                    </span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  )
}
