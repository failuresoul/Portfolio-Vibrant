import gsap from 'gsap'
import { useRef, useState } from 'react'
import { play } from '../audio/sound.js'
import { prefersReducedMotion } from '../lib/motion.js'
import { useGame } from '../store/useGame.js'
import styles from './RavenPost.module.css'

// Netlify only finds forms in static HTML, so index.html has a hidden copy. Keep the names the same in both places.
const FORM = 'raven-post'
const TIMEOUT_MS = 15_000
const FIELDS = [
  { name: 'name', label: 'Name', type: 'text', autoComplete: 'name', maxLength: 100, missing: 'Enter your name.' },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email', maxLength: 200, missing: 'Enter your email address.' },
  { name: 'message', label: 'Message', maxLength: 5000, rows: 6, missing: 'Write a message.' },
]

function validate(data) {
  const errors = Object.fromEntries(FIELDS.filter(({ name }) => !data.get(name).trim()).map(({ name, missing }) => [name, missing]))
  if (!errors.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.get('email').trim())) errors.email = 'Enter an address like name@example.com.'
  return errors
}

async function send(data) {
  // The dev server has no Netlify Forms, so pretend that it worked
  if (import.meta.env.DEV) return
  const response = await fetch('/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(data).toString(),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
}

export default function RavenPost({ email }) {
  const form = useRef(null)
  const raven = useRef(null)
  const [status, setStatus] = useState('idle') // idle | sending | sent | error
  const [errors, setErrors] = useState({})

  const fly = () => {
    play('raven')
    if (prefersReducedMotion()) return
    const wings = raven.current.querySelector('[data-part=wing]')
    gsap
      .timeline()
      .set(raven.current, { autoAlpha: 1, x: 0, y: 0, scale: 1 })
      .to(wings, { scaleY: -0.7, transformOrigin: '50% 100%', duration: 0.13, repeat: 17, yoyo: true, ease: 'sine.inOut' }, 0)
      .to(raven.current, { x: () => window.innerWidth * 0.6, duration: 2.3, ease: 'power1.in' }, 0)
      .to(raven.current, { y: -420, scale: 0.35, duration: 2.3, ease: 'power2.in' }, 0)
      .to(raven.current, { autoAlpha: 0, duration: 0.4 }, 1.9)
  }

  const onSubmit = async (event) => {
    event.preventDefault()
    if (status === 'sending') return
    const data = new FormData(form.current)
    const found = validate(data)
    setErrors(found)
    const [first] = Object.keys(found)
    if (first) {
      setStatus('idle')
      form.current.elements[first].focus()
      return
    }
    setStatus('sending')
    try {
      await send(data)
      form.current.reset()
      setStatus('sent')
      useGame.getState().sendRaven()
      fly()
    } catch {
      setStatus('error') // the text stays in the fields
    }
  }

  return (
    <form className={styles.form} ref={form} name={FORM} method="POST" action="/" data-netlify="true" netlify-honeypot="bot-field" noValidate onSubmit={onSubmit}>
      <input type="hidden" name="form-name" value={FORM} />
      <p className={styles.trap} aria-hidden="true">
        <label>
          Leave this empty <input name="bot-field" tabIndex={-1} autoComplete="off" />
        </label>
      </p>
      {FIELDS.map(({ name, label, missing: _missing, ...props }) => {
        const Field = props.rows ? 'textarea' : 'input'
        const error = errors[name]
        return (
          <div key={name} className={styles.field}>
            <label htmlFor={`raven-${name}`}>{label}</label>
            <Field
              id={`raven-${name}`}
              name={name}
              required
              aria-invalid={error ? 'true' : undefined}
              aria-describedby={error ? `raven-${name}-error` : undefined}
              onChange={() => error && setErrors({ ...errors, [name]: undefined })}
              {...props}
            />
            {error && (
              <p className={styles.error} id={`raven-${name}-error`}>
                {error}
              </p>
            )}
          </div>
        )
      })}
      <div className={styles.send}>
        <button className={styles.button} type="submit" disabled={status === 'sending'}>
          {status === 'sending' ? 'Sending' : 'Send the raven'}
        </button>
        <svg className={styles.raven} ref={raven} viewBox="0 0 80 50" aria-hidden="true">
          <path d="M4 34l18-4c6-7 18-9 28-6l6-6c5-3 11-1 12 4l8 3-9 2c-2 8-10 14-22 14-12 0-24-2-41-7z" />
          <path data-part="wing" d="M24 30C26 14 34 5 50 1c-4 8-4 18 0 26z" />
        </svg>
      </div>
      <div aria-live="polite">
        {status === 'sent' && <p className={styles.sent}>Thank you. Your message was sent.</p>}
        {status === 'error' && (
          <p className={styles.error}>
            The message was not sent. Please try again, or write to <a href={`mailto:${email}`}>{email}</a>.
          </p>
        )}
      </div>
    </form>
  )
}
