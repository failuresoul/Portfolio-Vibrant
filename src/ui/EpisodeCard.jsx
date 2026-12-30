import { useState } from 'react'
import { Link } from 'react-router-dom'
import { hoverSound } from '../audio/sound.js'
import styles from './EpisodeCard.module.css'
import Icon from './Icon.jsx'
import Motes from './Motes.jsx'
import SigilArt from './SigilArt.jsx'

export default function EpisodeCard({ episode, kingdom, watched }) {
  const [previewing, setPreviewing] = useState(false)
  const { number, title, oneLiner, meta, link, topics } = episode
  const show = () => setPreviewing(true)
  const hide = () => setPreviewing(false)
  return (
    <li className={styles.card} onPointerEnter={show} onPointerLeave={hide} onFocus={show} onBlur={hide}>
      <div className={styles.cover}>
        <div className={styles.pan}>
          <SigilArt episode={episode} kingdom={kingdom} />
        </div>
        {previewing && <Motes icon={kingdom.icon} density={6} />}
        {watched && (
          <span className={styles.watched}>
            <Icon name="check" /> Watched
          </span>
        )}
      </div>
      <div className={styles.text}>
        <p className={styles.number}>{`Episode ${number}`}</p>
        <h3>
          <Link to={link} {...hoverSound}>{title}</Link>
        </h3>
        <p>{oneLiner ?? topics?.join(', ')}</p>
        {meta.length > 0 && <p className={styles.meta}>{meta.join(' · ')}</p>}
      </div>
    </li>
  )
}
