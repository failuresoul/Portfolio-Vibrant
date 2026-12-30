import { Link } from 'react-router-dom'
import page from './page.module.css'

export default function NotFound() {
  return (
    <div className={page.section}>
      <title>Lost in the fog | The Lantern Crown</title>
      <h1>Lost in the fog</h1>
      <p className={page.lore}>No road leads here. This page does not exist.</p>
      <p>
        <Link to="/realm">Return to the realm</Link>
      </p>
    </div>
  )
}
