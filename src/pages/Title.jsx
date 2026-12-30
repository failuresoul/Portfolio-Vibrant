import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { duck } from '../audio/sound.js'
import realm, { getKingdom, getProjects } from '../lib/content.js'
import { prefersReducedMotion } from '../lib/motion.js'
import { usePreload } from '../lib/usePreload.js'
import { playIntro } from '../scenes/introTimeline.js'
import { END } from '../scenes/shot.js'
import { useGame } from '../store/useGame.js'
import { SoundButton } from '../ui/HudButton.jsx'
import IronButton from '../ui/IronButton.jsx'
import Loader from '../ui/Loader.jsx'
import ProjectEntry from '../ui/ProjectEntry.jsx'
import SceneBoundary from '../ui/SceneBoundary.jsx'
import SealButton from '../ui/SealButton.jsx'
import Settings from '../ui/Settings.jsx'
import Sparks from '../ui/Sparks.jsx'
import TitleStill from '../ui/TitleStill.jsx'
import page from './page.module.css'
import styles from './Title.module.css'

const IntroScene = lazy(() => import('../scenes/IntroScene.jsx'))
const INTRO_SOUNDS = ['fire', 'seal-crack', 'parchment', 'strike', 'drums']
const NO_SOUNDS = []
const forge = getKingdom('iron-forge')
const words = realm.name.toUpperCase().split(' ')

// The opening plays once per page load. Coming back to the title from another page goes straight to the menu.
let played = false

export default function Title() {
  const navigate = useNavigate()
  const { state: request } = useLocation()
  const quality = useGame((state) => state.quality)
  const covered = useGame((state) => state.covered)
  const introSeen = useGame((state) => state.introSeen)
  const { seeIntro, setCinematic } = useGame.getState()
  const [still, setStill] = useState(false) // the 3D scene failed
  const flat = still || quality === '2d' || prefersReducedMotion()

  // loading -> intro -> menu
  const [stage, setStage] = useState(() => (flat || played ? 'menu' : 'loading'))
  const [short, setShort] = useState(introSeen)
  const [sceneProgress, setSceneProgress] = useState(0)
  const [settings, setSettings] = useState(false)
  const [onScreen, setOnScreen] = useState(true)
  const cinematic = stage !== 'menu'
  const assets = usePreload(stage === 'loading', short ? NO_SOUNDS : INTRO_SOUNDS)
  const progress = assets * 0.3 + sceneProgress * 0.7

  const shot = useRef({ ...END })
  const intro = useRef(null)
  const sparks = useRef(null)
  const section = useRef(null)
  const title = useRef(null)
  const subtitle = useRef(null)
  const menu = useRef(null)
  const veil = useRef(null)

  const showMenu = useCallback(() => {
    played = true
    seeIntro()
    setStage('menu')
  }, [seeIntro])
  const skip = useCallback(() => {
    sparks.current?.stop()
    if (intro.current) intro.current.finish({ skipped: true })
    else showMenu()
  }, [showMenu])

  // Hides the HUD and the rest of the page while the opening runs, before the first paint
  useLayoutEffect(() => {
    setCinematic(cinematic)
    if (cinematic) window.scrollTo(0, 0)
    return () => setCinematic(false)
  }, [cinematic, setCinematic])

  // Everything is loaded: give the flame a moment to reach full size
  useEffect(() => {
    if (stage !== 'loading' || progress < 0.999) return undefined
    const timer = setTimeout(() => setStage('intro'), 450)
    return () => clearTimeout(timer)
  }, [stage, progress])

  useLayoutEffect(() => {
    if (stage !== 'intro') return undefined
    const ui = {
      words: [...title.current.querySelectorAll('[data-word]')],
      subtitle: subtitle.current,
      menu: menu.current,
      veil: veil.current,
      stage: title.current,
      burst: (letter) => sparks.current?.burst(letter),
    }
    const release = duck()
    intro.current = playIntro(shot.current, ui, { short, onEnd: showMenu })
    return () => {
      intro.current.stop()
      intro.current = null
      release()
    }
  }, [stage, short, showMenu])

  useEffect(() => {
    if (!cinematic) return undefined
    const onKey = (event) => event.key === 'Escape' && skip()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [cinematic, skip])

  // The skip button disappears with the opening, so keyboard focus moves on to the menu
  const wasCinematic = useRef(cinematic)
  useEffect(() => {
    if (wasCinematic.current && !cinematic && document.activeElement === document.body) menu.current.focus({ preventScroll: true })
    wasCinematic.current = cinematic
  }, [cinematic])

  // No need to draw the scene when it is scrolled away
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting))
    observer.observe(section.current)
    return () => observer.disconnect()
  }, [])

  const replay = () => {
    setShort(false)
    setStage('intro')
  }
  // "Replay the intro" in the settings, here or on another page
  const answered = useRef(null)
  useEffect(() => {
    if (!request?.replay || answered.current === request.replay || flat || sceneProgress < 1) return
    answered.current = request.replay
    window.history.replaceState({ ...window.history.state, usr: null }, '')
    setShort(false)
    setStage('intro')
  }, [request, flat, sceneProgress])
  const failed = () => {
    setStill(true)
    skip()
  }

  return (
    <>
      <section
        className={`${styles.stage} ${flat ? styles.still : ''}`}
        ref={section}
        data-cinematic={cinematic}
        data-stage={stage}
        onClick={cinematic ? skip : undefined}
      >
        <TitleStill />
        {!flat && (
          <SceneBoundary fallback={null} onError={failed}>
            <Suspense fallback={null}>
              <div className={`${styles.scene} ${sceneProgress === 1 ? styles.shown : ''}`}>
                <IntroScene shot={shot} kingdoms={realm.kingdoms} quality={quality} active={onScreen && !covered} onProgress={setSceneProgress} />
              </div>
            </Suspense>
          </SceneBoundary>
        )}
        <div className={styles.veil} ref={veil} />

        <div className={styles.center}>
          <div ref={title}>
            <h1 className={styles.name} aria-label={realm.name}>
              {words.map((word) => (
                <span key={word} className={styles.word} data-word aria-hidden="true">
                  {[...word].map((letter, i) => (
                    <span key={i} className={styles.letter} data-letter={letter}>
                      {letter}
                    </span>
                  ))}
                </span>
              ))}
            </h1>
          </div>
          <p className={styles.subtitle} ref={subtitle}>
            {realm.subtitle}
          </p>
          <nav className={styles.menu} ref={menu} tabIndex={-1} aria-label="Title menu" inert={cinematic}>
            <SealButton onClick={() => navigate('/realm')}>Begin the Chronicle</SealButton>
            <ul>
              <li>
                <Link to="/chronicle">
                  Chronicle <span>Timeline</span>
                </Link>
              </li>
              <li>
                <Link to="/council">
                  Council <span>About me</span>
                </Link>
              </li>
              <li>
                <button type="button" aria-haspopup="dialog" onClick={() => setSettings(true)}>
                  Settings
                </button>
              </li>
              <li>
                <a href={realm.simpleVersion}>Simple version</a>
              </li>
            </ul>
          </nav>
        </div>
        <Sparks ref={sparks} />

        {stage === 'loading' && <Loader progress={progress} leaving={progress >= 0.999} />}
        {cinematic && (
          <div className={styles.controls} onClick={(event) => event.stopPropagation()}>
            <SoundButton />
            <IronButton onClick={skip}>Skip intro</IronButton>
          </div>
        )}
        {!cinematic && !flat && sceneProgress === 1 && (
          <button className={styles.replay} type="button" onClick={replay}>
            Replay the opening
          </button>
        )}
        <Settings open={settings} onClose={() => setSettings(false)} />
      </section>

      <div className={page.section} inert={cinematic}>
        <h2>{realm.role}</h2>
        <p className={styles.intro}>{realm.intro}</p>
        <section>
          <h2>Forged and proven</h2>
          <p className={page.lead}>Three builds to look at first.</p>
          {getProjects(realm.flagships).map((project) => (
            <ProjectEntry key={project.slug} project={project} detailed />
          ))}
          <Link className={styles.more} to="/kingdom/iron-forge">
            All {forge.projects.length} projects in {forge.name}
          </Link>
        </section>
      </div>
    </>
  )
}
