import { useState } from 'react'
import { Link } from 'react-router-dom'
import { hoverSound } from '../audio/sound.js'
import realm, { getKingdom } from '../lib/content.js'
import { WALLS } from '../lib/weapons.js'
import styles from './Armory.module.css'
import page from './page.module.css'

const walls = WALLS.map((wall) => ({ ...wall, skills: realm.armory.filter(({ label }) => wall.labels.includes(label)).flatMap(({ skills }) => skills) }))

// Hover, focus or tap a weapon to read where it was used. The plaque keeps the last one, so its links can be reached.
function Wall({ name, plain, skills, shapes }) {
  const [chosen, setChosen] = useState(skills[0].name)
  const { projects } = skills.find((skill) => skill.name === chosen)
  return (
    <section className={styles.wall}>
      <h2>
        {name} <span>{plain}</span>
      </h2>
      <ul className={styles.rack}>
        {skills.map((skill, i) => (
          <li key={skill.name}>
            <button
              type="button"
              aria-pressed={skill.name === chosen}
              onClick={() => setChosen(skill.name)}
              onFocus={() => setChosen(skill.name)}
              onPointerEnter={(event) => {
                hoverSound.onPointerEnter(event)
                if (event.pointerType === 'mouse') setChosen(skill.name)
              }}
            >
              <svg viewBox="0 0 64 64" aria-hidden="true">
                <path d={shapes[i % shapes.length]} fillRule="evenodd" />
              </svg>
              {skill.name}
            </button>
          </li>
        ))}
      </ul>
      <div className={styles.plaque} aria-live="polite">
        <h3>{chosen}</h3>
        <ul>
          {projects.map(({ slug, title, link, kingdom }) => (
            <li key={slug}>
              <Link to={link}>{title}</Link>, {getKingdom(kingdom).name}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default function Armory() {
  return (
    <div className={page.section}>
      <h1>The armory</h1>
      <p className={page.lore}>Tools I have used. Pick one to see the projects it was used in.</p>
      {walls.map((wall) => (
        <Wall key={wall.name} {...wall} />
      ))}
    </div>
  )
}
