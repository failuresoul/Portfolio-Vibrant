import { useNavigate } from 'react-router-dom'
import { play } from '../audio/sound.js'
import { detectQuality } from '../lib/capability.js'
import { useGame } from '../store/useGame.js'
import IronButton from './IronButton.jsx'
import Modal from './Modal.jsx'
import styles from './Settings.module.css'

const QUALITY_LABELS = { auto: 'Automatic', high: 'High', medium: 'Medium', low: 'Low', '2d': 'Parchment map only (2D)' }

function Volume({ label, value, onChange, onRelease }) {
  return (
    <label className={styles.row}>
      {label}
      <input type="range" min="0" max="1" step="0.05" value={value} onChange={(event) => onChange(Number(event.target.value))} onPointerUp={onRelease} />
    </label>
  )
}

export default function Settings({ open, onClose }) {
  const { soundOn, setSound, musicVolume, sfxVolume, setVolumes, quality, qualityChosen, setQuality, setAutoQuality, reducedMotion, setReducedMotion, showFps } = useGame()
  const navigate = useNavigate()
  const changeQuality = ({ target: { value } }) => (value === 'auto' ? setAutoQuality(detectQuality()) : setQuality(value))

  // Less motion also means the parchment map, unless the visitor picked a quality
  const changeMotion = ({ target: { checked } }) => {
    setReducedMotion(checked)
    if (!qualityChosen) setAutoQuality(detectQuality())
  }
  const replay = () => {
    onClose()
    navigate('/', { state: { replay: Date.now() } })
  }

  return (
    <Modal open={open} onClose={onClose} title="Settings">
      <label className={styles.row}>
        Sound
        <input type="checkbox" checked={soundOn} onChange={(event) => setSound(event.target.checked)} />
      </label>
      <Volume label="Music volume" value={musicVolume} onChange={(value) => setVolumes({ musicVolume: value })} />
      <Volume label="Effects volume" value={sfxVolume} onChange={(value) => setVolumes({ sfxVolume: value })} onRelease={() => play('click')} />
      <label className={styles.row}>
        Graphics
        <select value={qualityChosen ? quality : 'auto'} onChange={changeQuality}>
          {Object.entries(QUALITY_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label className={styles.row}>
        Reduce motion
        <input type="checkbox" checked={reducedMotion} onChange={changeMotion} />
      </label>
      {import.meta.env.DEV && (
        <label className={styles.row}>
          Show FPS (development)
          <input type="checkbox" checked={showFps ?? false} onChange={(event) => useGame.setState({ showFps: event.target.checked })} />
        </label>
      )}
      {quality !== '2d' && !reducedMotion && (
        <div className={styles.replay}>
          <IronButton onClick={replay}>Replay the intro</IronButton>
        </div>
      )}
    </Modal>
  )
}
