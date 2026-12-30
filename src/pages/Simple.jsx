import { useEffect } from 'react'
import realm from '../lib/content.js'
import page from './page.module.css'

// Netlify redirects /simple on the server. This covers links inside the app and local development.
export default function Simple() {
  useEffect(() => {
    window.location.replace(realm.simpleVersion)
  }, [])

  return (
    <div className={page.section}>
      <title>{`Simple version | ${realm.name}`}</title>
      <h1>Simple version</h1>
      <p className={page.more}>
        <a href={realm.simpleVersion}>Open {realm.simpleVersion}</a>
      </p>
    </div>
  )
}
