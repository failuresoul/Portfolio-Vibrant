import { hoverSound, play } from '../audio/sound.js'
import styles from './CloseButton.module.css'
import Icon from './Icon.jsx'

export default function CloseButton({ onClick, label = 'Close' }) {
  return (
    <button
      className={styles.close}
      type="button"
      aria-label={label}
      onClick={() => {
        play('click')
        onClick()
      }}
      {...hoverSound}
    >
      <Icon name="close" />
    </button>
  )
}
