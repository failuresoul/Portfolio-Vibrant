import realm from '../lib/content.js'
import Education from '../ui/Education.jsx'
import page from './page.module.css'

// The contact details are in the footer, which Layout shows on every page
export default function Council() {
  return (
    <div className={page.section}>
      <title>{`About and contact | ${realm.name}`}</title>
      <h1>The council</h1>
      <div className={page.text}>
        {realm.about.map((text) => (
          <p key={text}>{text}</p>
        ))}
        <p>
          <a href="#contact">Contact details</a>
        </p>
      </div>
      <section>
        <h2>Skills</h2>
        <dl className={page.facts}>
          {realm.skillGroups.map(({ label, items }) => (
            <div key={label} style={{ display: 'contents' }}>
              <dt>{label}</dt>
              <dd>{items.join(', ')}</dd>
            </div>
          ))}
        </dl>
      </section>
      <Education />
      <section>
        <h2>Clubs and teams</h2>
        <ul className={page.rows}>
          {realm.experience.map(({ title, org, start, end, summary }) => (
            <li key={org}>
              <strong>{title}</strong>
              <p>{org}</p>
              <p>{summary}</p>
              <span>{`${start} to ${end.toLowerCase()}`}</span>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2>Awards</h2>
        <ul className={page.rows}>
          {realm.achievements.map(({ title, event, year }) => (
            <li key={event}>
              <strong>{title}</strong>
              <p>{event}</p>
              <span>{year}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
