import { useEffect, useRef } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import realm from '../lib/content.js'
import { seasonsOf } from '../lib/episodes.js'
import { LOST, pageMeta } from '../lib/meta.js'
import { finishedQuests } from '../lib/quests.js'
import { useGame } from '../store/useGame.js'
import { notify } from '../store/useToasts.js'
import Fps from './Fps.jsx'
import Hud from './Hud.jsx'
import styles from './Layout.module.css'
import Toasts from './Toast.jsx'

export default function Layout() {
  const { pathname, hash } = useLocation()
  const visitedKingdoms = useGame((state) => state.visitedKingdoms)
  const watchedEpisodes = useGame((state) => state.watchedEpisodes)
  const ravenSent = useGame((state) => state.ravenSent)
  const showFps = useGame((state) => state.showFps)
  const cinematic = useGame((state) => state.cinematic)
  const main = useRef(null)
  const firstRender = useRef(true)

  // Prerendered pages arrive with these tags, see scripts/prerender.mjs. Moving inside the app updates them.
  useEffect(() => {
    const { title, description, path } = pageMeta(pathname) ?? LOST
    document.title = title
    document.querySelector('meta[name="description"]').content = description
    const canonical = document.querySelector('link[rel="canonical"]')
    if (canonical && path) canonical.href = new URL(path, canonical.href).href
  }, [pathname])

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

  useEffect(() => {
    const { questLog, finishQuest } = useGame.getState()
    const finished = finishedQuests(realm.quests, { pathname, visitedKingdoms, watchedEpisodes, ravenSent, seasons: seasonsOf() })
    for (const id of finished.filter((quest) => !questLog.includes(quest))) {
      finishQuest(id)
      notify({ title: 'Quest updated', text: `Finished: ${realm.quests.find((quest) => quest.id === id).title}` })
    }
  }, [pathname, visitedKingdoms, watchedEpisodes, ravenSent])

  return (
    <>
      <a className={styles.skip} href="#main">
        Skip to content
      </a>
      <Hud floating={pathname === '/'} hidden={cinematic} />
      <main id="main" ref={main} tabIndex={-1}>
        <Outlet />
      </main>
      <footer className={styles.footer} id="contact" inert={cinematic}>
        <h2>Send a raven</h2>
        <p>
          Hiring, or want to talk about a project? Email me, or use <Link to="/council#raven-post">the contact form</Link>.
        </p>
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
      <Toasts />
      {import.meta.env.DEV && showFps && <Fps />}
    </>
  )
}
