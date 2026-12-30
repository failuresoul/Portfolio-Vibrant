import { useEffect, useRef } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import realm from '../lib/content.js'
import styles from './Layout.module.css'
import Sigil from './Sigil.jsx'

export default function Layout() {
  const { pathname, hash } = useLocation()
  const main = useRef(null)
  const firstRender = useRef(true)

  // New pages start at the top and move focus there, so keyboard and screen reader users land in the right place
  useEffect(() => {
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView()
    } else if (!firstRender.current) {
      window.scrollTo(0, 0)
      main.current.focus({ preventScroll: true })
    }
    firstRender.current = false
  }, [pathname, hash])

  return (
    <>
      <a className={styles.skip} href="#main">
        Skip to content
      </a>
      <header className={styles.header}>
        <Link className={styles.brand} to="/">
          <Sigil />
          <span>{realm.name}</span>
        </Link>
        <nav className={styles.nav} aria-label="Main">
          <Link to="/kingdom/iron-forge">Projects</Link>
          <Link to="/realm">Realm</Link>
          <Link to="/council">About</Link>
          <a href={realm.cv}>CV</a>
          <a href={realm.simpleVersion}>Simple version</a>
        </nav>
      </header>
      <main id="main" ref={main} tabIndex={-1}>
        <Outlet />
      </main>
      <footer className={styles.footer} id="contact">
        <h2>Send a raven</h2>
        <p>Hiring, or want to talk about a project? Email me.</p>
        <ul>
          {realm.contact.map(({ label, value, href }) => (
            <li key={label}>
              <span>{label}</span> <a href={href}>{value}</a>
            </li>
          ))}
        </ul>
        <nav aria-label="More pages">
          <Link to="/armory">Skills by project</Link>
          <Link to="/chronicle">Timeline</Link>
          <Link to="/credits">Credits</Link>
        </nav>
      </footer>
    </>
  )
}
