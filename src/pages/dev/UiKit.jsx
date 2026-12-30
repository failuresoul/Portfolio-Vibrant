import { useState } from 'react'
import { duck, SFX } from '../../audio/sound.js'
import realm from '../../lib/content.js'
import { useGame } from '../../store/useGame.js'
import { notify } from '../../store/useToasts.js'
import BannerTitle from '../../ui/BannerTitle.jsx'
import ChapterCard from '../../ui/ChapterCard.jsx'
import Icon from '../../ui/Icon.jsx'
import IronButton from '../../ui/IronButton.jsx'
import Modal from '../../ui/Modal.jsx'
import ParchmentPanel from '../../ui/ParchmentPanel.jsx'
import QuestLog, { QuestList } from '../../ui/QuestLog.jsx'
import SealButton from '../../ui/SealButton.jsx'
import { Toast } from '../../ui/Toast.jsx'
import Tooltip from '../../ui/Tooltip.jsx'
import styles from './UiKit.module.css'

const COLORS = ['iron', 'night', 'crimson', 'gold', 'frost', 'parchment', 'ink']
const TEXTURES = ['parchment', 'iron', 'cloth']

// The same component twice: at rest, and with its animation. `replay` adds a button that mounts the second one again.
function Specimen({ name, idle, animated, replay = false }) {
  const [run, setRun] = useState(0)
  return (
    <section className={styles.specimen}>
      <h2>{name}</h2>
      <div className={styles.pair}>
        <div>
          <h3>Idle</h3>
          {idle}
        </div>
        <div>
          <h3>Animated</h3>
          <div key={run}>{animated}</div>
          {replay && (
            <div className={styles.replay}>
              <IronButton onClick={() => setRun(run + 1)}>Replay</IronButton>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

function SoundBoard() {
  const { soundOn, setSound } = useGame()
  const [release, setRelease] = useState(null)
  const toggleDuck = () => {
    if (release) {
      release()
      setRelease(null)
    } else {
      const end = duck()
      setRelease(() => end) // React calls a bare function, so it is wrapped
    }
  }
  return (
    <section className={styles.specimen}>
      <h2>Sound</h2>
      <p>{soundOn ? 'Sound is on. Effects and music have their own volume in Settings.' : 'Sound is off, so nothing below can be heard yet.'}</p>
      <div className={styles.row}>
        <IronButton onClick={() => setSound(!soundOn)}>{soundOn ? 'Turn sound off' : 'Turn sound on'}</IronButton>
        <IronButton disabled={!soundOn} aria-pressed={Boolean(release)} onClick={toggleDuck}>
          {release ? 'End the cutscene' : 'Start a cutscene (lowers music)'}
        </IronButton>
      </div>
      <div className={styles.row}>
        {SFX.map((name) => (
          <IronButton key={name} disabled={!soundOn} sound={name}>
            {name}
          </IronButton>
        ))}
      </div>
    </section>
  )
}

const panelText = (
  <>
    <h3>By order of the forge</h3>
    <p>
      Every blade is tested before it leaves the hall. Read about <a href="/works/educore-lms">EduCore LMS</a>.
    </p>
  </>
)
const chapter = { season: 2, episode: 3, title: 'The Iron Forge', text: 'Every tool in this hall was made to be used.' }
const toast = { title: 'Quest updated', text: 'Finished: Reach the capital' }

export default function UiKit() {
  const [open, setOpen] = useState(null)
  const close = () => setOpen(null)

  return (
    <div className={styles.kit}>
      <title>{`UI kit | ${realm.name}`}</title>
      <meta name="robots" content="noindex" />
      <h1>The armorer's bench</h1>
      <p className={styles.lead}>Every interface piece, at rest and in motion. The bar at the top of the page is the HUD.</p>

      <section className={styles.specimen}>
        <h2>Colors and textures</h2>
        <ul className={styles.swatches}>
          {COLORS.map((name) => (
            <li key={name}>
              <div style={{ background: `var(--${name})` }} />
              {name}
            </li>
          ))}
        </ul>
        <ul className={styles.textures}>
          {TEXTURES.map((name) => (
            <li key={name}>
              <div style={{ background: `var(--bg-${name})` }} />
              {name}
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.specimen}>
        <h2>Type</h2>
        <p className={styles.display}>{realm.title}</p>
        <p className={styles.heading}>Cinzel for headings and labels</p>
        <p>EB Garamond for reading. It stays clear in long passages, with <em>italics for lore</em> and <strong>bold for facts</strong>.</p>
      </section>

      <Specimen name="Parchment panel" replay idle={<ParchmentPanel>{panelText}</ParchmentPanel>} animated={<ParchmentPanel unroll seed={2}>{panelText}</ParchmentPanel>} />
      <Specimen name="Banner title" idle={<BannerTitle as="h4" sway={false}>Quantvale</BannerTitle>} animated={<BannerTitle as="h4">Quantvale</BannerTitle>} />
      <Specimen name="Seal button" replay idle={<SealButton>Break the seal</SealButton>} animated={<SealButton playOnMount>Break the seal</SealButton>} />

      <section className={styles.specimen}>
        <h2>Iron button</h2>
        <p>Hover, press or tab to it to see its other states.</p>
        <div className={styles.row}>
          <IronButton>Button</IronButton>
          <IronButton to="/realm">Link to the realm</IronButton>
          <IronButton disabled>Disabled</IronButton>
        </div>
      </section>

      <Specimen name="Chapter card" replay idle={<ChapterCard {...chapter} />} animated={<ChapterCard {...chapter} animate />} />

      <Specimen
        name="Tooltip"
        idle={
          <div className={styles.tooltip}>
            <Tooltip open text="Shown open here">
              <IronButton>Open tooltip</IronButton>
            </Tooltip>
          </div>
        }
        animated={
          <div className={styles.tooltip}>
            <Tooltip text="Escape hides me">
              <IronButton>Hover or focus me</IronButton>
            </Tooltip>
          </div>
        }
      />

      <Specimen
        name="Toast"
        idle={<Toast {...toast} onClose={() => {}} />}
        animated={<IronButton onClick={() => notify(toast)}>Send a toast</IronButton>}
      />

      <Specimen
        name="Quest log"
        idle={<div className={styles.quests}><QuestList done={[realm.quests[0].id]} /></div>}
        animated={<IronButton aria-haspopup="dialog" onClick={() => setOpen('quests')}>Open the drawer</IronButton>}
      />

      <section className={styles.specimen}>
        <h2>Modal</h2>
        <IronButton aria-haspopup="dialog" onClick={() => setOpen('modal')}>Open the modal</IronButton>
      </section>

      <section className={styles.specimen}>
        <h2>Icons</h2>
        <div className={styles.row}>
          {['soundOn', 'soundOff', 'scroll', 'settings', 'close', 'check'].map((name) => <Icon key={name} name={name} />)}
        </div>
      </section>

      <SoundBoard />

      <QuestLog open={open === 'quests'} onClose={close} />
      <Modal open={open === 'modal'} onClose={close} title="A letter arrives">
        <p>Focus stays inside this letter. Escape, the cross or a click outside closes it.</p>
        <SealButton onClick={close}>Accept</SealButton>
      </Modal>
    </div>
  )
}
