import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '../lib/motion.js'
import styles from './Motes.module.css'

// Drifting particles per kingdom: [color, x speed, y speed, largest radius], speeds in pixels per second
const KINDS = {
  forge: ['255,150,60', 8, -46, 2.2],
  keep: ['255,205,110', 6, -16, 2],
  spring: ['190,235,228', 5, -20, 7],
  scales: ['207,232,245', 10, 6, 2.2],
  wall: ['238,245,249', 14, 34, 2.4],
  banner: ['190,235,150', 12, -8, 2.2],
  leaf: ['205,215,110', 26, 12, 2.6],
}

// Drawn on a 2D canvas. Stops while it is off screen, and draws nothing with reduced motion.
export default function Motes({ icon, density = 1 }) {
  const canvas = useRef(null)

  useEffect(() => {
    const node = canvas.current
    if (prefersReducedMotion()) return undefined
    const context = node.getContext('2d')
    const [color, vx, vy, largest] = KINDS[icon]
    let motes = []
    let frame = 0
    let last = 0

    const resize = () => {
      Object.assign(node, { width: node.clientWidth, height: node.clientHeight })
      const count = Math.min(90, Math.round((node.width * node.height * density) / 9000))
      motes = Array.from({ length: count }, () => ({
        x: Math.random() * node.width, y: Math.random() * node.height, depth: 0.3 + Math.random() * 0.7, phase: Math.random() * 6,
      }))
    }
    const wrap = (value, size) => ((value % size) + size) % size
    const draw = (now) => {
      const step = Math.min(now - last, 100) / 1000
      last = now
      context.clearRect(0, 0, node.width, node.height)
      for (const mote of motes) {
        mote.x = wrap(mote.x + (vx * mote.depth + Math.sin(now / 900 + mote.phase) * 9) * step, node.width)
        mote.y = wrap(mote.y + vy * mote.depth * step, node.height)
        context.fillStyle = `rgba(${color},${(0.2 + 0.5 * mote.depth * (0.6 + 0.4 * Math.sin(now / 400 + mote.phase))) / Math.max(1, largest / 3)})`
        context.beginPath()
        context.arc(mote.x, mote.y, largest * mote.depth, 0, Math.PI * 2)
        context.fill()
      }
      frame = requestAnimationFrame(draw)
    }

    const resizer = new ResizeObserver(resize)
    resizer.observe(node)
    const watcher = new IntersectionObserver(([{ isIntersecting }]) => {
      cancelAnimationFrame(frame)
      if (isIntersecting) frame = requestAnimationFrame(draw)
    })
    watcher.observe(node)
    return () => {
      cancelAnimationFrame(frame)
      resizer.disconnect()
      watcher.disconnect()
    }
  }, [icon, density])

  return <canvas className={styles.motes} ref={canvas} aria-hidden="true" />
}
