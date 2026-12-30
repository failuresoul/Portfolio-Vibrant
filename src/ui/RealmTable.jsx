import gsap from 'gsap'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { hoverSound, play, stopSfx } from '../audio/sound.js'
import realm, { getKingdom } from '../lib/content.js'
import { KINGDOM_ICONS } from '../lib/icons.js'
import { kingdomSummary } from '../lib/kingdomSummary.js'
import { isPlainClick, prefersReducedMotion } from '../lib/motion.js'
import { useGamepad } from '../lib/useGamepad.js'
import RealmScene from '../scenes/realm/RealmScene.jsx'
import { useGame } from '../store/useGame.js'
import ChapterCard from './ChapterCard.jsx'
import CloseButton from './CloseButton.jsx'
import Halls from './Halls.jsx'
import IronButton from './IronButton.jsx'
import Loader from './Loader.jsx'
import Minimap from './Minimap.jsx'
import ParchmentPanel from './ParchmentPanel.jsx'
import styles from './RealmTable.module.css'

const focusOnMount = (node) => node?.focus({ preventScroll: true })

// The 3D map with everything around it. The name plates are links in map order: Tab selects a kingdom, Enter travels
// there, and a click or tap selects it. Travelling is a flight, then an arrival scene, then `onArrive` opens the page.
export default function RealmTable({ quality, parked, onArrive, onFlat }) {
  const visited = useGame((state) => state.visitedKingdoms)
  const selected = useGame((state) => state.selected)
  const setSelected = useGame((state) => state.select)
  const [hovered, setHovered] = useState(null)
  const [progress, setProgress] = useState(0)
  const labels = useRef({})
  const minimap = useRef(null)
  const pilot = useRef(null)
  const [trip, setTrip] = useState(null) // { kingdom, phase: 'flight' | 'arrival' }
  const journey = useRef(null) // what the scene reads every frame
  const timeline = useRef(null)
  const stick = useRef(null)
  const navigate = useNavigate()
  const ready = progress === 1
  const kingdom = selected && getKingdom(selected)

  if (parked && trip) {
    setTrip(null)
    setHovered(null)
  }

  const hover = useCallback((id) => {
    setHovered(id)
    if (id) play('hover')
  }, [])
  const close = () => {
    setSelected(null)
    pilot.current.goHome()
  }

  const arrive = (id, { skipped = false } = {}) => {
    timeline.current?.kill()
    if (skipped) stopSfx()
    onArrive(id)
  }

  const travel = (event, id) => {
    if (!isPlainClick(event) || prefersReducedMotion()) return // the link works as usual, with a crossfade
    event.preventDefault()
    fly(id)
  }

  const fly = (id) => {
    if (journey.current) return
    const { place } = useGame.getState()
    const flight = pilot.current.plan(place ?? realm.kingdoms.find(({ origin }) => origin).id, id)
    const run = { flight, t: 0, push: 0, now: flight.sample(0) }
    const destination = getKingdom(id)
    const landing = flight.duration - 0.3
    journey.current = run
    setHovered(null)
    setTrip({ kingdom: destination, phase: 'flight' })
    play('raven')
    play('wind')
    timeline.current = gsap
      .timeline()
      .to(run, { t: 1, duration: flight.duration, ease: 'sine.inOut' }, 0)
      .call(() => setTrip({ kingdom: destination, phase: 'arrival' }), null, landing)
      .to(run, { push: 1, duration: 1.3, ease: 'power2.inOut' }, landing)
      .call(() => arrive(id), null, landing + 2)
  }

  useGamepad(stick, (button) => {
    if (parked || !ready) return
    const { covered, openPanel } = useGame.getState()
    if (button === 'menu') openPanel(covered ? null : 'places')
    else if (covered && button === 'back') openPanel(null)
    else if (covered) return
    else if (trip) arrive(trip.kingdom.id, { skipped: true })
    else if (button === 'back') close()
    else if (!selected) setSelected(pilot.current.nearest())
    else if (prefersReducedMotion()) navigate(`/kingdom/${selected}`)
    else fly(selected)
  })

  // Leaving the map in any way, also with the browser's back button, ends the flight. Coming back starts at the gate.
  useEffect(() => {
    if (!ready) return undefined
    if (parked) {
      timeline.current?.kill()
      journey.current = null
      return undefined
    }
    const { place } = useGame.getState()
    if (!place) return undefined
    if (prefersReducedMotion()) return void pilot.current.goHome(0, true)
    pilot.current.standAt(place)
    const timer = setTimeout(() => pilot.current?.goHome(0.75, true), 180)
    return () => clearTimeout(timer)
  }, [parked, ready])

  useEffect(() => () => timeline.current?.kill(), [])

  useEffect(() => {
    if (parked || trip) return undefined
    const onKey = (event) => {
      if (event.key === 'Escape' && !document.querySelector('dialog[open]')) setSelected(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [parked, trip, setSelected])

  return (
    <div className={`${styles.table} ${hovered ? styles.pointing : ''}`}>
      <RealmScene
        kingdoms={realm.kingdoms}
        {...{ quality, hovered, visited, labels, minimap, pilot, journey, stick, parked }}
        selected={trip ? null : selected}
        destination={trip?.kingdom}
        onHover={hover}
        onSelect={setSelected}
        onProgress={setProgress}
      />

      <div className={`${styles.overlay} ${trip ? styles.away : ''}`} inert={!ready || Boolean(trip)}>
        <nav aria-label="Kingdoms">
          <ul className={styles.plates}>
            {realm.kingdoms.map(({ id, name, icon }) => (
              <li key={id} ref={(node) => void (labels.current[id] = node)}>
                <Link
                  className={`${styles.plate} ${id === selected || id === hovered ? styles.active : ''} ${visited.includes(id) ? styles.visited : ''}`}
                  to={`/kingdom/${id}`}
                  draggable="false"
                  onFocus={() => setSelected(id)}
                  onPointerEnter={(event) => event.pointerType === 'mouse' && hover(id)}
                  onPointerLeave={() => setHovered(null)}
                  onClick={(event) => {
                    // detail is 0 for the keyboard and for screen readers: those travel at once
                    if (event.detail === 0) return travel(event, id)
                    if (!isPlainClick(event)) return
                    event.preventDefault()
                    setSelected(id)
                  }}
                >
                  <svg viewBox="0 0 56 56" aria-hidden="true">
                    <path d={KINGDOM_ICONS[icon]} fillRule="evenodd" />
                  </svg>
                  <span className={styles.name}>{name}</span>
                  <span className={styles.state}>{visited.includes(id) ? ', visited' : ', not visited yet'}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.info} aria-live="polite">
          {kingdom && (
            <ParchmentPanel key={kingdom.id} unroll seed={kingdom.name.length}>
              <div className={styles.head}>
                <h2>{kingdom.name}</h2>
                <CloseButton onClick={close} label={`Close ${kingdom.name}`} />
              </div>
              <p className={styles.lore}>{kingdom.lore}</p>
              <p>{kingdomSummary(kingdom, realm)}</p>
              <div className={styles.travel}>
                <IronButton to={`/kingdom/${kingdom.id}`} sound="sword" onClick={(event) => travel(event, kingdom.id)} aria-label={`Travel to ${kingdom.name}`}>
                  Travel
                </IronButton>
              </div>
            </ParchmentPanel>
          )}
        </div>

        <Halls className={styles.halls} />
        <div className={styles.tools}>
          <Minimap ref={minimap} selected={selected} />
          <div className={styles.buttons}>
            <IronButton onClick={close}>Return to keep</IronButton>
            <button className={styles.flat} type="button" onClick={onFlat} {...hoverSound}>
              Show the parchment map
            </button>
          </div>
        </div>
        <p className={styles.help}>Drag to move, right-drag to turn, scroll to zoom. Keys: WASD, Q and E, plus and minus. Tab picks a kingdom, Enter travels.</p>
      </div>
      {trip && (
        <div className={styles.cinema} onClick={() => arrive(trip.kingdom.id, { skipped: true })}>
          <p className={styles.state} role="status">{`Travelling to ${trip.kingdom.name}`}</p>
          {trip.phase === 'arrival' && (
            <div className={styles.chapter} style={{ '--tint': trip.kingdom.color }}>
              <ChapterCard className={styles.card} season={trip.kingdom.season} title={trip.kingdom.name} text={trip.kingdom.plain} animate slam />
            </div>
          )}
          {/* A click bubbles to the scene around it. Holding Enter from the Travel button must not skip at once. */}
          <button className={styles.skip} type="button" ref={focusOnMount} onKeyDown={(event) => event.repeat && event.preventDefault()}>
            Skip the journey
          </button>
        </div>
      )}
      {!ready && <Loader progress={progress} />}
    </div>
  )
}
