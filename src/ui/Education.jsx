import realm from '../lib/content.js'
import page from '../pages/page.module.css'

export default function Education() {
  return (
    <section>
      <h2>Education</h2>
      <ul className={page.rows}>
        {realm.education.map(({ degree, school, start, end, grade }) => (
          <li key={degree}>
            <strong>{degree}</strong>
            <p>{school}</p>
            <span>{`${start} to ${end}. ${grade}`}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
