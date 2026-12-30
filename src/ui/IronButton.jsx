import { Link } from 'react-router-dom'
import { hoverSound, play } from '../audio/sound.js'
import styles from './IronButton.module.css'

// A link when `to` or `href` is given, otherwise a button. `sound` is the effect played on click.
export default function IronButton({ to, href, onClick, sound = 'click', children, ...props }) {
  const shared = {
    ...props,
    ...hoverSound,
    className: styles.button,
    onClick: (event) => {
      play(sound)
      onClick?.(event)
    },
  }
  if (to) return <Link to={to} {...shared}>{children}</Link>
  if (href) return <a href={href} {...shared}>{children}</a>
  return <button type="button" {...shared}>{children}</button>
}
