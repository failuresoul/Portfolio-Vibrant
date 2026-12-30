import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { hoverSound, play } from '../audio/sound.js'
import realm from '../lib/content.js'
import { locationName } from '../lib/location.js'
import { useGame } from '../store/useGame.js'
import styles from './Hud.module.css'
import Icon from './Icon.jsx'
import QuestLog from './QuestLog.jsx'
import Settings from './Settings.jsx'
import Sigil from './Sigil.jsx'
import Tooltip from './Tooltip.jsx'

function HudButton({ icon, label, onClick, ...props }) {
  return (
    <Tooltip text={label} side="bottom" align="end">
      <button className={styles.icon} type="button" aria-label={label} onClick={onClick} {...hoverSound} {...props}>
        <Icon name={icon} />
      </button>
    </Tooltip>
  )
}

export default function Hud() {
  const { pathname } = useLocation()
  const { soundOn, setSound } = useGame()
  const [panel, setPanel] = useState(null)
  const close = () => setPanel(null)
  const openPanel = (name) => {
    play('click')
    setPanel(name)
  }

  return (
    <header className={styles.hud}>
      <Link className={styles.brand} to="/" aria-label={`${realm.title}, home`} {...hoverSound}>
        <Sigil />
      </Link>
      <p className={styles.location}>{locationName(pathname)}</p>
      <nav className={styles.nav} aria-label="Main">
        <Link to="/kingdom/iron-forge">Projects</Link>
        <Link to="/realm">Realm</Link>
        <Link to="/council">About</Link>
        <a href={realm.cv}>CV</a>
        <a href={realm.simpleVersion}>Simple version</a>
      </nav>
      <div className={styles.tools}>
        <HudButton icon={soundOn ? 'soundOn' : 'soundOff'} label={soundOn ? 'Turn sound off' : 'Turn sound on'} onClick={() => setSound(!soundOn)} />
        <HudButton icon="scroll" label="Quest log" aria-haspopup="dialog" onClick={() => openPanel('quests')} />
        <HudButton icon="settings" label="Settings" aria-haspopup="dialog" onClick={() => openPanel('settings')} />
      </div>
      <QuestLog open={panel === 'quests'} onClose={close} />
      <Settings open={panel === 'settings'} onClose={close} />
    </header>
  )
}
