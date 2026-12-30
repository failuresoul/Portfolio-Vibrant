import gsap from 'gsap'
import { useEffect, useImperativeHandle, useRef } from 'react'
import styles from './Sparks.module.css'

const PER_BURST = 16

// A canvas over the title. `ref.current.burst(element)` throws sparks from the lower edge of an element.
export default function Sparks({ ref }) {
  const canvas = useRef(null)
  const sparks = useRef([])
  const tick = useRef(null)

  const stop = () => {
    if (tick.current) gsap.ticker.remove(tick.current)
    tick.current = null
    sparks.current = []
    const node = canvas.current
    node?.getContext('2d').clearRect(0, 0, node.width, node.height)
  }

  const draw = (time, delta) => {
    const node = canvas.current
    const context = node.getContext('2d')
    const step = Math.min(delta, 50) / 1000
    context.clearRect(0, 0, node.width, node.height)
    context.lineCap = 'round'
    for (const spark of sparks.current) {
      spark.life -= step
      spark.vy += 900 * step
      spark.x += spark.vx * step
      spark.y += spark.vy * step
      context.globalAlpha = Math.max(0, spark.life / spark.span)
      context.strokeStyle = spark.life > spark.span * 0.6 ? '#fff0c0' : '#ff9b3d'
      context.lineWidth = spark.width
      context.beginPath()
      context.moveTo(spark.x, spark.y)
      context.lineTo(spark.x - spark.vx * 0.03, spark.y - spark.vy * 0.03)
      context.stroke()
    }
    sparks.current = sparks.current.filter(({ life }) => life > 0)
    if (!sparks.current.length) stop()
  }

  useImperativeHandle(ref, () => ({
    stop,
    burst(element) {
      const node = canvas.current
      const frame = node.getBoundingClientRect()
      const box = element.getBoundingClientRect()
      if (!tick.current) {
        node.width = frame.width
        node.height = frame.height
        tick.current = draw
        gsap.ticker.add(draw)
      }
      for (let i = 0; i < PER_BURST; i++) {
        const angle = -Math.PI * Math.random()
        const force = 120 + Math.random() * 420
        const span = 0.35 + Math.random() * 0.45
        sparks.current.push({
          x: box.left - frame.left + box.width * Math.random(),
          y: box.top - frame.top + box.height * 0.8,
          vx: Math.cos(angle) * force,
          vy: Math.sin(angle) * force * 0.8,
          life: span,
          span,
          width: 1 + Math.random() * 1.6,
        })
      }
    },
  }))
  useEffect(() => stop, [])

  return <canvas className={styles.sparks} ref={canvas} aria-hidden="true" />
}
