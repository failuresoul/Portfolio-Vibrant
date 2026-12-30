import gsap from 'gsap'
import { lazy, Suspense, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { detectQuality } from '../lib/capability.js'
import { isPlainClick, prefersReducedMotion } from '../lib/motion.js'
import { tornEdge } from '../lib/tornEdge.js'
import { useGame } from '../store/useGame.js'
import Loader from './Loader.jsx'
import styles from './RealmStage.module.css'
import SceneBoundary from './SceneBoundary.jsx'

const RealmTable = lazy(() => import('./RealmTable.jsx'))

// Wraps the map and the kingdom pages. The 3D table stays here, stopped and hidden, while a kingdom is open, so the way
// back is instant. Pages change behind a sheet of parchment, or with a short crossfade when there was no flight.
export default function RealmStage() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const quality = useGame((state) => state.quality)
  const setQuality = useGame((state) => state.setQuality)
  const [failed, setFailed] = useState(false)
  const [opened, setOpened] = useState(false)
  const table = useRef(null)
  const page = useRef(null)
  const sheet = useRef(null)
  const before = useRef(pathname)
  const covering = useRef(false)
  const rescue = useRef(null)
  const clipPath = useMemo(() => tornEdge(5, 26), [])

  const onRealm = /^\/realm\/?$/.test(pathname)
  const flat = quality === '2d' || failed
  if (onRealm && !opened) setOpened(true)

  const uncover = () => {
    if (!covering.current) return
    covering.current = false
    rescue.current?.kill()
    gsap.killTweensOf(sheet.current)
    gsap.to(sheet.current, { xPercent: 115, duration: 0.55, delay: 0.05, ease: 'power2.inOut', onComplete: () => gsap.set(sheet.current, { autoAlpha: 0 }) })
  }

  // The parchment covers the screen, the page changes, and the effect below pulls the parchment away
  const wipeTo = (path) => {
    covering.current = true
    rescue.current?.kill()
    gsap.killTweensOf(sheet.current)
    gsap.fromTo(sheet.current, { xPercent: -115, autoAlpha: 1 }, {
      xPercent: 0,
      duration: 0.45,
      ease: 'power2.inOut',
      onComplete: () => {
        navigate(path)
        // If the visitor goes back at this very moment, the page never changes and the effect does not run
        rescue.current = gsap.delayedCall(0.5, uncover)
      },
    })
  }

  useLayoutEffect(() => {
    if (before.current === pathname) return
    before.current = pathname
    gsap.killTweensOf([table.current, page.current])
    const covered = covering.current
    if (covered) uncover()
    else gsap.fromTo(page.current, { opacity: 0 }, { opacity: 1, duration: 0.3, clearProps: 'opacity' })
    gsap.to(table.current, { autoAlpha: onRealm ? 1 : 0, duration: covered ? 0 : 0.3 })
  }, [pathname, onRealm])

  useLayoutEffect(() => {
    const nodes = [sheet.current, table.current, page.current]
    return () => {
      rescue.current?.kill()
      gsap.killTweensOf(nodes)
    }
  }, [])

  const context = {
    flat,
    // Someone who asks for 3D on a device that defaults to 2D gets the lightest version
    showTable: () => {
      const detected = detectQuality()
      setFailed(false)
      setQuality(detected === '2d' ? 'low' : detected)
    },
    // For links back to the table
    leave: (event) => {
      if (!isPlainClick(event) || flat || !opened || prefersReducedMotion()) return
      event.preventDefault()
      wipeTo('/realm')
    },
  }

  return (
    <>
      <div className={onRealm ? styles.table : styles.parked} ref={table} inert={!onRealm} data-immersive={(onRealm && !flat) || undefined}>
        {opened && !flat && (
          <SceneBoundary fallback={null} onError={() => setFailed(true)}>
            <Suspense fallback={<div className={styles.loading}><Loader progress={0} /></div>}>
              {/* A new key builds a new canvas, because some settings cannot change on a running one */}
              <RealmTable key={quality} quality={quality} parked={!onRealm} onArrive={(id) => wipeTo(`/kingdom/${id}`)} onFlat={() => setQuality('2d')} />
            </Suspense>
          </SceneBoundary>
        )}
      </div>
      <div className={styles.page} ref={page}>
        <Outlet context={context} />
      </div>
      <div className={styles.sheet} ref={sheet} style={{ clipPath }} aria-hidden="true" />
    </>
  )
}
