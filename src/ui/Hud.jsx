import { Link, useLocation } from 'react-router-dom'
import { hoverSound, play } from '../audio/sound.js'
import realm from '../lib/content.js'
import { locationName } from '../lib/location.js'
import { useGame } from '../store/useGame.js'
import styles from './Hud.module.css'
import { HudButton, SoundButton } from './HudButton.jsx'
import QuestLog from './QuestLog.jsx'
import Settings from './Settings.jsx'
import SiteMenu from './SiteMenu.jsx'
import Sigil from './Sigil.jsx'

// `floating` lies over the page (title screen). `hidden` is for cutscenes.
export default function Hud({ floating = false, hidden = false }) {
  const { pathname } = useLocation()
  const panel = useGame((state) => state.panel)
  const setPanel = useGame((state) => state.openPanel)
  const close = () => setPanel(null)
  const openPanel = (name) => {
    play('click')
    setPanel(name)
  }

  return (
    <header className={`${styles.hud} ${floating ? styles.floating : ''} ${hidden ? styles.hidden : ''}`} inert={hidden}>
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
        <SoundButton />
        <HudButton icon="scroll" label="Quest log" aria-haspopup="dialog" onClick={() => openPanel('quests')} />
        <HudButton icon="menu" label="All places" aria-haspopup="dialog" onClick={() => openPanel('places')} />
        <HudButton icon="settings" label="Settings" aria-haspopup="dialog" onClick={() => openPanel('settings')} />
      </div>
      <QuestLog open={panel === 'quests'} onClose={close} />
      <SiteMenu open={panel === 'places'} onClose={close} />
      <Settings open={panel === 'settings'} onClose={close} />
    </header>
  )
}
