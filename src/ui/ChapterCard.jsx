import { useEffect, useRef } from 'react'
import { duck, play } from '../audio/sound.js'
import { useEntrance } from '../lib/motion.js'
import { roman } from '../lib/roman.js'
import styles from './ChapterCard.module.css'

// `animate` plays the entrance with drums, and lowers the music until it ends. `slam` makes that entrance short and hard.
export default function ChapterCard({ season, episode, title, text, animate = false, slam = false, className = '' }) {
  const card = useRef(null)

  useEntrance(card, animate, (gsap) => {
    if (slam) {
      gsap
        .timeline()
        .from('[data-part=title]', { autoAlpha: 0, scale: 2.4, duration: 0.28, ease: 'power4.in' })
        .fromTo(card.current, { y: 9 }, { y: 0, duration: 0.5, ease: 'elastic.out(1.4, 0.3)', immediateRender: false })
        .from('[data-part=line]', { scaleX: 0, duration: 0.5, ease: 'power3.out' }, 0.28)
        .from('[data-part=number], [data-part=text]', { autoAlpha: 0, duration: 0.4 }, 0.4)
      return
    }
    gsap
      .timeline({ defaults: { ease: 'power3.out' } })
      .from('[data-part=line]', { scaleX: 0, duration: 1.2 })
      .from('[data-part=number]', { autoAlpha: 0, y: 8, duration: 0.7 }, 0.4)
      .from('[data-part=title]', { autoAlpha: 0, scale: 1.12, filter: 'blur(8px)', duration: 1.4 }, 0.7)
      .from('[data-part=text]', { autoAlpha: 0, duration: 1 }, 1.5)
  })
  useEffect(() => {
    if (!animate) return undefined
    const release = duck()
    play('drums')
    const timer = setTimeout(release, 4000)
    return () => {
      clearTimeout(timer)
      release()
    }
  }, [animate])

  return (
    <div className={`${styles.card} ${className}`} ref={card}>
      <p className={styles.number} data-part="number">{[`Season ${roman(season)}`, episode && `Episode ${episode}`].filter(Boolean).join(' · ')}</p>
      <div className={styles.line} data-part="line" />
      <h2 className={styles.title} data-part="title">
        {title}
      </h2>
      <div className={styles.line} data-part="line" />
      {text && <p data-part="text">{text}</p>}
    </div>
  )
}
