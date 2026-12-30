import { useId } from 'react'
import CloseButton from './CloseButton.jsx'
import Dialog from './Dialog.jsx'
import styles from './Modal.module.css'
import ParchmentPanel from './ParchmentPanel.jsx'

export default function Modal({ open, onClose, title, children }) {
  const id = useId()
  return (
    <Dialog open={open} onClose={onClose} labelledBy={id} className={styles.modal}>
      <ParchmentPanel unroll seed={3}>
        <div className={styles.head}>
          <h2 id={id}>{title}</h2>
          <CloseButton onClick={onClose} />
        </div>
        {children}
      </ParchmentPanel>
    </Dialog>
  )
}
