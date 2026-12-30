import { Link } from 'react-router-dom'
import page from './page.module.css'

export default function NotFound() {
  return (
    <div className={page.section}>
      <title>Page not found | The Lantern Crown</title>
      <h1>Beyond the map</h1>
      <p className={page.lore}>This page does not exist.</p>
      <p>
        <Link to="/">Return to the realm</Link>
      </p>
    </div>
  )
}
