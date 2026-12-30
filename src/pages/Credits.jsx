import { Link } from 'react-router-dom'
import realm from '../lib/content.js'
import page from './page.module.css'

const { coAuthors, supervisors } = realm.credits

export default function Credits() {
  return (
    <div className={page.section}>
      <title>{`Credits | ${realm.name}`}</title>
      <h1>Credits</h1>
      <p className={page.lore}>No banner is carried alone.</p>
      {coAuthors.length > 0 && (
        <section>
          <h2>Co-authors</h2>
          <ul className={page.rows}>
            {coAuthors.map(({ name, battles }) => (
              <li key={name}>
                <strong>{name}</strong>
                {battles.map(({ id, title }) => (
                  <p key={id}>
                    <Link to={`/battle/${id}`}>{title}</Link>
                  </p>
                ))}
              </li>
            ))}
          </ul>
        </section>
      )}
      {supervisors.length > 0 && (
        <section>
          <h2>Supervisors</h2>
          <ul className={page.rows}>
            {supervisors.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
