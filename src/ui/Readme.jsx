import { useEffect, useId, useState } from 'react'
import { loadReadme } from '../lib/readmes.js'
import IronButton from './IronButton.jsx'
import ParchmentPanel from './ParchmentPanel.jsx'
import styles from './Readme.module.css'

// The project's README from GitHub. Long ones start folded, so the end of the page stays near.
export default function Readme({ repo }) {
  const id = useId()
  const [html, setHtml] = useState(null)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    let live = true
    loadReadme(repo).then((text) => live && setHtml(text), () => live && setHtml(''))
    return () => {
      live = false
    }
  }, [repo])

  if (html === '') return null
  const folded = !open && (html?.length ?? 0) > 2500
  return (
    <section className={styles.readme} aria-labelledby={id}>
      <h2 id={id}>From the project README</h2>
      <ParchmentPanel seed={repo.length}>
        {/* Safe: scripts/readme.mjs sanitizes the HTML at build time */}
        <div className={`${styles.text} ${folded ? styles.folded : ''}`} inert={folded} dangerouslySetInnerHTML={{ __html: html ?? '<p>Loading</p>' }} />
      </ParchmentPanel>
      {(folded || open) && (
        <IronButton onClick={() => setOpen(!open)} aria-expanded={open}>
          {open ? 'Fold the README' : 'Read the full README'}
        </IronButton>
      )}
    </section>
  )
}
