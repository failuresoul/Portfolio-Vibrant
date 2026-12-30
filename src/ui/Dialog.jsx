import { useEffect, useRef } from 'react'
import { useGame } from '../store/useGame.js'

// Native <dialog>: it keeps focus inside, closes with Escape and gives focus back. A click outside closes it too.
export default function Dialog({ open, onClose, labelledBy, className, children }) {
  const dialog = useRef(null)

  useEffect(() => {
    const node = dialog.current
    if (open && !node.open) node.showModal()
    if (!open && node.open) node.close()
  }, [open])

  useEffect(() => {
    if (!open) return undefined
    useGame.setState({ covered: true })
    return () => useGame.setState({ covered: false })
  }, [open])

  return (
    <dialog
      className={className}
      ref={dialog}
      aria-labelledby={labelledBy}
      onClose={onClose}
      onClick={(event) => event.target === dialog.current && onClose()}
    >
      {open && children}
    </dialog>
  )
}
