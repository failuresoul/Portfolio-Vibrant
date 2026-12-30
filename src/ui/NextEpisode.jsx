import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { prefersReducedMotion } from '../lib/motion.js'
import IronButton from './IronButton.jsx'
import styles from './NextEpisode.module.css'
import SigilArt from './SigilArt.jsx'

const SECONDS = 5

// The countdown starts when the visitor has scrolled down to this card. It stops when they scroll away, open a dialog
// or cancel, and it never starts with reduced motion.
export default function NextEpisode({ episode, kingdom }) {
  const card = useRef(null)
  const navigate = useNavigate()
  const [counting, setCounting] = useState(false)
  const [cancelled, setCancelled] = useState(false)
  const [left, setLeft] = useState(SECONDS)

  useEffect(() => {
    if (cancelled || prefersReducedMotion()) return undefined
    let scrolled = false
    let visible = false
    const update = () => setCounting(scrolled && visible)
    const onScroll = () => {
      if (window.scrollY < 40) return
      scrolled = true
      update()
    }
    const watcher = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      update()
    }, { threshold: 0.7 })
    watcher.observe(card.current)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      watcher.disconnect()
      window.removeEventListener('scroll', onScroll)
    }
  }, [cancelled])

  useEffect(() => {
    if (!counting || cancelled) return undefined
    let rest = SECONDS
    const timer = setInterval(() => {
      if (document.hidden || document.querySelector('dialog[open]')) return
      rest -= 1
      setLeft(rest)
      if (rest === 0) {
        clearInterval(timer)
        navigate(episode.link)
      }
    }, 1000)
    return () => {
      clearInterval(timer)
      setLeft(SECONDS)
    }
  }, [counting, cancelled, navigate, episode.link])

  const running = counting && !cancelled
  return (
    <aside className={styles.next} ref={card} aria-label="Next episode">
      <div className={styles.cover}>
        <SigilArt episode={episode} kingdom={kingdom} />
      </div>
      <div className={styles.text}>
        <p className={styles.label}>
          {running ? <span aria-hidden="true">{`Next episode in ${left}`}</span> : 'Next episode'}
        </p>
        <p className={styles.hidden} role="status">{running ? `The next episode opens in ${SECONDS} seconds. You can cancel.` : ''}</p>
        <h2>{episode.title}</h2>
        <div className={styles.buttons}>
          <IronButton to={episode.link}>Watch now</IronButton>
          {running && <IronButton onClick={() => setCancelled(true)}>Cancel</IronButton>}
        </div>
        {running && <div className={styles.bar} />}
      </div>
    </aside>
  )
}
