import { achievements, experience, realm, resume, skills } from '../content.js'
import page from '../pages/page.module.css'

export default function About() {
  return (
    <>
      <section>
        <h2>About me</h2>
        <div className={page.text}>
          {realm.about.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </div>
      </section>
      <section>
        <h2>The armory: skills</h2>
        <dl className={page.facts}>
          {skills.map(({ label, items }) => (
            <div key={label} style={{ display: 'contents' }}>
              <dt>{label}</dt>
              <dd>{items.join(', ')}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section>
        <h2>Education</h2>
        <ul className={page.rows}>
          {resume.education.map(({ degree, school, start, end, grade }) => (
            <li key={degree}>
              <strong>{degree}</strong>
              <p>{school}</p>
              <span>{`${start} to ${end}. ${grade}`}</span>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2>Service: clubs and teams</h2>
        <ul className={page.rows}>
          {experience.map(({ title, org, start, end, summary }) => (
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
        <h2>Honours</h2>
        <ul className={page.rows}>
          {achievements.map(({ title, event, year }) => (
            <li key={event}>
              <strong>{title}</strong>
              <p>{event}</p>
              <span>{year}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
