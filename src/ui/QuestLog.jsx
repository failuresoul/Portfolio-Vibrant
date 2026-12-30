import { useId, useState } from 'react'
import realm from '../lib/content.js'
import { useGame } from '../store/useGame.js'
import CloseButton from './CloseButton.jsx'
import Dialog from './Dialog.jsx'
import Icon from './Icon.jsx'
import styles from './QuestLog.module.css'

// `fresh` quests were finished since the log was last open, and get a flourish
export function QuestList({ done, fresh = [] }) {
  return (
    <ul className={styles.list}>
      {realm.quests.map(({ id, title, text }) => (
        <li key={id} className={`${done.includes(id) ? styles.done : ''} ${fresh.includes(id) ? styles.fresh : ''}`}>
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
  const [seen, setSeen] = useState(done) // what was done when the log was last closed
  const close = () => {
    setSeen(done)
    onClose()
  }
  return (
    <Dialog open={open} onClose={close} labelledBy={id} className={styles.drawer}>
      <div className={styles.inner}>
        <div className={styles.head}>
          <h2 id={id}>Quest log</h2>
          <CloseButton onClick={close} />
        </div>
        <p className={styles.count}>{`${done.length} of ${realm.quests.length} finished`}</p>
        <QuestList done={done} fresh={done.filter((quest) => !seen.includes(quest))} />
      </div>
    </Dialog>
  )
}
