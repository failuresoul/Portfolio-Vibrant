import { Link } from 'react-router-dom'

// The rooms that are not kingdoms, for both maps
export default function Halls({ className }) {
  return (
    <nav className={className} aria-label="Halls">
      <Link to="/armory">Armory</Link>
      <Link to="/council">Council</Link>
      <Link to="/chronicle">Chronicle</Link>
      <Link to="/credits">Credits</Link>
    </nav>
  )
}
