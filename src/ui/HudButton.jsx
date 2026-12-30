import { hoverSound } from '../audio/sound.js'
import { useGame } from '../store/useGame.js'
import styles from './HudButton.module.css'
import Icon from './Icon.jsx'
import Tooltip from './Tooltip.jsx'

export function HudButton({ icon, label, onClick, ...props }) {
  return (
    <Tooltip text={label} side="bottom" align="end">
      <button className={styles.icon} type="button" aria-label={label} onClick={onClick} {...hoverSound} {...props}>
        <Icon name={icon} />
      </button>
    </Tooltip>
  )
}

export function SoundButton() {
  const { soundOn, setSound } = useGame()
  const label = soundOn ? 'Turn sound off' : 'Turn sound on'
  return <HudButton icon={soundOn ? 'soundOn' : 'soundOff'} label={label} onClick={() => setSound(!soundOn)} />
}
