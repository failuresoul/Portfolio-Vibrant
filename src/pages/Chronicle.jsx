import { Link } from 'react-router-dom'
import realm from '../lib/content.js'
import page from './page.module.css'

export default function Chronicle() {
  return (
    <div className={page.section}>
      <title>{`Timeline | ${realm.name}`}</title>
      <h1>The chronicle</h1>
      <p className={page.lore}>Projects, studies, clubs and awards, by the season they began.</p>
      {realm.seasons.map(({ year, events }) => (
        <section key={year}>
          <h2>{year}</h2>
          <ul className={page.rows}>
            {events.map(({ id, type, title, text, season, link }) => (
              <li key={id}>
                <strong>{link ? <Link to={link}>{title}</Link> : title}</strong>
                <p>{text}</p>
                <span>{[type, season].filter(Boolean).join(', ')}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
