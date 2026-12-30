import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import realm from '../lib/content.js'
import { prefersReducedMotion } from '../lib/motion.js'
import IronButton from '../ui/IronButton.jsx'
import styles from './Chronicle.module.css'
import page from './page.module.css'

// One cloth, scrolled sideways: drag, wheel, arrow keys, buttons, or a finger
export default function Chronicle() {
  const strip = useRef(null)
  const drag = useRef(null)
  const move = (direction) =>
    strip.current.scrollBy({ left: direction * strip.current.clientWidth * 0.7, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })

  // The wheel moves the cloth until its end, then the page scrolls as usual. React's own wheel events cannot stop that.
  useEffect(() => {
    const node = strip.current
    const onWheel = (event) => {
      if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return
      const end = node.scrollWidth - node.clientWidth
      if (event.deltaY > 0 ? node.scrollLeft >= end - 1 : node.scrollLeft <= 0) return
      event.preventDefault()
      node.scrollLeft += event.deltaY
    }
    node.addEventListener('wheel', onWheel, { passive: false })
    return () => node.removeEventListener('wheel', onWheel)
  }, [])

  return (
    <>
      <div className={`${page.section} ${styles.head}`}>
        <h1>The chronicle</h1>
        <p className={page.lore}>Projects, papers, studies, clubs and awards, by season. The newest come first.</p>
        <div className={styles.buttons}>
          <IronButton onClick={() => move(-1)}>Newer</IronButton>
          <IronButton onClick={() => move(1)}>Older</IronButton>
        </div>
      </div>
      <section
        className={styles.strip}
        ref={strip}
        tabIndex={0}
        aria-label="Timeline, scrolls sideways"
        onPointerDown={(event) => {
          if (event.pointerType === 'mouse' && event.button === 0) drag.current = { x: event.clientX, left: strip.current.scrollLeft, moved: false }
        }}
        onPointerMove={(event) => {
          if (!drag.current) return
          const distance = event.clientX - drag.current.x
          if (Math.abs(distance) > 5 && !drag.current.moved) {
            drag.current.moved = true
            strip.current.setPointerCapture(event.pointerId)
          }
          if (drag.current.moved) strip.current.scrollLeft = drag.current.left - distance
        }}
        onPointerUp={() => {
          drag.current = null
        }}
        onPointerCancel={() => {
          drag.current = null
        }}
        onDragStart={(event) => event.preventDefault()}
      >
        <ol className={styles.cloth}>
          {realm.seasons.map(({ year, season, events }) => (
            <li key={`${season}${year}`} className={styles.panel}>
              <h2>{[season, year].filter(Boolean).join(' ')}</h2>
              <ul>
                {events.map(({ id, type, title, text, link, when }) => (
                  <li key={id}>
                    <span>{[type, when].filter(Boolean).join(', ')}</span>
                    <strong>{link ? <Link to={link}>{title}</Link> : title}</strong>
                    {text && <p>{text}</p>}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </section>
    </>
  )
}
