import { Link } from 'react-router-dom'
import realm from '../lib/content.js'
import Chamber from '../ui/Chamber.jsx'
import Education from '../ui/Education.jsx'
import ParchmentPanel from '../ui/ParchmentPanel.jsx'
import RavenPost from '../ui/RavenPost.jsx'
import styles from './Council.module.css'
import page from './page.module.css'

const email = realm.contact.find(({ label }) => label === 'Email').value

export default function Council() {
  return (
    <div className={page.section}>
      <div className={styles.top}>
        <div className={page.text}>
          <h1>The council</h1>
          {realm.about.map((text) => (
            <p key={text}>{text}</p>
          ))}
          <p>
            <a href="#raven-post">Write to me</a>
          </p>
        </div>
        <Chamber />
      </div>
      <section>
        <h2>On the table now</h2>
        <ul className={page.rows}>
          {realm.now.map(({ month, text }) => (
            <li key={text}>
              <p>{text}</p>
              <span>{month}</span>
            </li>
          ))}
        </ul>
      </section>
      <Education />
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
        <p className={page.more}>
          <Link to="/armory">Skills by project, in the armory</Link>
        </p>
      </section>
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
      <section id="raven-post">
        <ParchmentPanel seed={8}>
          <div className={styles.post}>
            <div>
              <h2>Raven post</h2>
              <p>Hiring, or want to talk about a project? This form goes to my inbox.</p>
              <ul>
                {realm.links.map(({ label, value, href }) => (
                  <li key={label}>
                    {label}: <a href={href}>{value}</a>
                  </li>
                ))}
              </ul>
            </div>
            <RavenPost email={email} />
          </div>
        </ParchmentPanel>
      </section>
    </div>
  )
}
