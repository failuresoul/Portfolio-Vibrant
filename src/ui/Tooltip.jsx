import { cloneElement, useId, useState } from 'react'
import styles from './Tooltip.module.css'

// Wraps one control. Shows on hover and on keyboard focus, and Escape hides it.
export default function Tooltip({ text, children, side = 'top', align = 'center', open = false }) {
  const id = useId()
  const [active, setActive] = useState(false)
  const visible = open || active

  return (
    <span
      className={styles.wrapper}
      onPointerEnter={() => setActive(true)}
      onPointerLeave={() => setActive(false)}
      onFocus={(event) => setActive(event.target.matches(':focus-visible'))}
      onBlur={() => setActive(false)}
      onKeyDown={(event) => event.key === 'Escape' && setActive(false)}
    >
      {cloneElement(children, { 'aria-describedby': visible ? id : undefined })}
      <span className={`${styles.tip} ${styles[side]} ${styles[align]}`} role="tooltip" id={id} hidden={!visible}>
        {text}
      </span>
    </span>
  )
}
