import { useId } from 'react'
import { Link } from 'react-router-dom'
import realm from '../lib/content.js'
import CloseButton from './CloseButton.jsx'
import Dialog from './Dialog.jsx'
import drawer from './QuestLog.module.css'
import styles from './SiteMenu.module.css'

const HALLS = [
  { to: '/realm', name: 'The war table', plain: 'Map' },
  { to: '/armory', name: 'The armory', plain: 'Skills by project' },
  { to: '/council', name: 'The council', plain: 'About and contact' },
  { to: '/chronicle', name: 'The chronicle', plain: 'Timeline' },
  { to: '/credits', name: 'Credits', plain: 'People and assets' },
]

const Group = ({ title, items, onClose }) => (
  <section className={styles.group}>
    <h3>{title}</h3>
    <ul>
      {items.map(({ to, name, plain }) => (
        <li key={to}>
          <Link to={to} onClick={onClose}>
            {name}
          </Link>
          {plain && <span>{plain}</span>}
        </li>
      ))}
    </ul>
  </section>
)

// Every place on the site as plain links, for people who do not use the map
export default function SiteMenu({ open, onClose }) {
  const id = useId()
  return (
    <Dialog open={open} onClose={onClose} labelledBy={id} className={drawer.drawer}>
      <div className={drawer.inner}>
        <div className={drawer.head}>
          <h2 id={id}>All places</h2>
          <CloseButton onClick={onClose} />
        </div>
        <Group title="Halls" items={HALLS} onClose={onClose} />
        <Group title="Kingdoms" items={realm.kingdoms.map(({ id: to, name, plain }) => ({ to: `/kingdom/${to}`, name, plain }))} onClose={onClose} />
        <Group title="Battles" items={realm.battles.map(({ link, title }) => ({ to: link, name: title }))} onClose={onClose} />
        <p className={styles.group}>
          <a href={realm.cv}>CV (PDF)</a>
        </p>
      </div>
    </Dialog>
  )
}
