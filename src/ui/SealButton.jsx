import gsap from 'gsap'
import { useEffect, useId, useRef } from 'react'
import { hoverSound, play } from '../audio/sound.js'
import { prefersReducedMotion } from '../lib/motion.js'
import styles from './SealButton.module.css'

const WAX = 'M61 5q14-3 25 7 13 3 18 16 11 9 9 23 5 13-4 24-2 14-15 20-8 11-22 11-13 7-25 0-14 1-22-10-13-5-15-18-10-10-5-23-2-14 9-23 4-13 17-17 12-12 30-10z'
const CRACK = 'M58 0 64 22 54 40 67 58 55 76 65 96 58 120'
const LANTERN = 'M52 38a8 8 0 0 1 16 0M45 44h30M49 44l-4 32h30l-4-32M60 50q9 10 0 19-9-9 0-19'

function Wax({ gradient }) {
  return (
    <>
      <path d={WAX} fill={`url(#${gradient})`} />
      <circle cx="60" cy="59" r="37" fill="none" stroke="#4f1212" strokeWidth="3" />
      <circle cx="60" cy="60.5" r="37" fill="none" stroke="#c55" strokeOpacity=".45" />
      <path d={LANTERN} fill="none" stroke="#ff9d8a" strokeOpacity=".35" strokeWidth="4" strokeLinejoin="round" transform="translate(0 1.5)" />
      <path d={LANTERN} fill="none" stroke="#430d0d" strokeWidth="4" strokeLinejoin="round" />
    </>
  )
}

// The seal cracks first, then `onClick` runs. With reduced motion `onClick` runs at once.
export default function SealButton({ children, onClick, playOnMount = false }) {
  const button = useRef(null)
  const timeline = useRef(null)
  const id = useId()

  const crack = (done) => {
    if (timeline.current?.isActive()) return
    play('seal-crack')
    if (prefersReducedMotion()) {
      done?.()
      return
    }
    const find = gsap.utils.selector(button)
    timeline.current = gsap
      .timeline()
      .to(find('svg'), { scale: 0.9, duration: 0.09, ease: 'power2.in' })
      .set(find('[data-part=crack]'), { autoAlpha: 1 })
      .fromTo(find('[data-part=crack]'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.14, ease: 'none' })
      .to(find('svg'), { scale: 1, duration: 0.25, ease: 'back.out(3)' })
      .to(find('[data-part=left]'), { x: -7, rotation: -7, svgOrigin: '60 120', duration: 0.25, ease: 'power3.out' }, '<')
      .to(find('[data-part=right]'), { x: 7, rotation: 7, svgOrigin: '60 120', duration: 0.25, ease: 'power3.out' }, '<')
      .set(find('[data-part=crack]'), { autoAlpha: 0 }, '<')
      .call(() => done?.())
      .to(find('[data-part=left], [data-part=right]'), { x: 0, rotation: 0, svgOrigin: '60 120', duration: 0.5, ease: 'power2.inOut' }, '+=0.7')
  }

  useEffect(() => {
    if (playOnMount) crack()
    return () => timeline.current?.revert()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <button className={styles.button} type="button" ref={button} onClick={() => crack(onClick)} {...hoverSound}>
      <svg viewBox="-8 -4 136 128" aria-hidden="true">
        <defs>
          <radialGradient id={`${id}wax`} cx=".36" cy=".28" r=".85">
            <stop offset="0" stopColor="#c23b32" />
            <stop offset=".45" stopColor="#8d2020" />
            <stop offset="1" stopColor="#4f1212" />
          </radialGradient>
          <clipPath id={`${id}left`}>
            <path d={`${CRACK}H-20V0z`} />
          </clipPath>
          <clipPath id={`${id}right`}>
            <path d={`${CRACK}H140V0z`} />
          </clipPath>
        </defs>
        <g data-part="left">
          <g clipPath={`url(#${id}left)`}>
            <Wax gradient={`${id}wax`} />
          </g>
        </g>
        <g data-part="right">
          <g clipPath={`url(#${id}right)`}>
            <Wax gradient={`${id}wax`} />
          </g>
        </g>
        <path data-part="crack" className={styles.crack} d={CRACK} pathLength="1" />
      </svg>
      <span>{children}</span>
    </button>
  )
}
