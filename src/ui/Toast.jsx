import { useEffect } from 'react'
import { play } from '../audio/sound.js'
import { useToasts } from '../store/useToasts.js'
import CloseButton from './CloseButton.jsx'
import Sigil from './Sigil.jsx'
import styles from './Toast.module.css'

export function Toast({ title, text, onClose, animate = false }) {
  return (
    <div className={`${styles.toast} ${animate ? styles.animate : ''}`}>
      <Sigil />
      <div>
        <strong>{title}</strong>
        <p>{text}</p>
      </div>
      <CloseButton onClick={onClose} label={`Dismiss: ${title}`} />
    </div>
  )
}

// Rendered once, in Layout. Messages come from notify().
export default function Toasts() {
  const { toasts, dismiss } = useToasts()
  const newest = toasts.at(-1)?.id
  useEffect(() => {
    if (newest) play('raven')
  }, [newest])

  return (
    <div className={styles.region} role="status">
      {toasts.map(({ id, title, text }) => (
        <Toast key={id} title={title} text={text} onClose={() => dismiss(id)} animate />
      ))}
    </div>
  )
}
