import { useId } from 'react'
import realm from '../lib/content.js'
import { useGame } from '../store/useGame.js'
import CloseButton from './CloseButton.jsx'
import Dialog from './Dialog.jsx'
import Icon from './Icon.jsx'
import styles from './QuestLog.module.css'

export function QuestList({ done }) {
  return (
    <ul className={styles.list}>
      {realm.quests.map(({ id, title, text }) => (
        <li key={id} className={done.includes(id) ? styles.done : ''}>
          <span className={styles.mark}>{done.includes(id) && <Icon name="check" />}</span>
          <div>
            <h3>{title}</h3>
            <p>{text}</p>
            {done.includes(id) && <p className={styles.state}>Finished</p>}
          </div>
        </li>
      ))}
    </ul>
  )
}

export default function QuestLog({ open, onClose }) {
  const id = useId()
  const done = useGame((state) => state.questLog)
  return (
    <Dialog open={open} onClose={onClose} labelledBy={id} className={styles.drawer}>
      <div className={styles.inner}>
        <div className={styles.head}>
          <h2 id={id}>Quest log</h2>
          <CloseButton onClick={onClose} />
        </div>
        <p className={styles.count}>{`${done.length} of ${realm.quests.length} finished`}</p>
        <QuestList done={done} />
      </div>
    </Dialog>
  )
}
