import { CameraControls, CameraControlsImpl } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useImperativeHandle, useRef } from 'react'
import { Box3, Vector3 } from 'three'
import { prefersReducedMotion } from '../../lib/motion.js'
import { arrivalPose, createFlight } from './flight.js'
import { LAND, placeOf, SIZE, toWorld } from './terrain.js'

const { ACTION } = CameraControlsImpl
// Left drag moves the map, right drag turns it. On touch: one finger moves, two fingers zoom and turn.
const MOUSE = { left: ACTION.SCREEN_PAN, middle: ACTION.DOLLY, right: ACTION.ROTATE, wheel: ACTION.DOLLY }
const TOUCHES = { one: ACTION.TOUCH_SCREEN_PAN, two: ACTION.TOUCH_DOLLY_ROTATE, three: ACTION.TOUCH_ROTATE }
const BOUNDS = new Box3(new Vector3(-SIZE.width / 2, 0, -SIZE.depth / 2), new Vector3(SIZE.width / 2, 0.6, SIZE.depth / 2))
// Upright screens see the table from its short side, so the long map fills the height
const HOME = { wide: [0, 6.5, 5.9, 0, 0, 0.3], tall: [6.4, 10.6, 0, 0.2, 0, 0] }
// The same with room for an open parchment
const ASIDE = { wide: [1.9, 8, 7.2, 1.9, 0, 0.4], tall: [8.6, 12, 0, 2.6, 0, 0] }
const PAN = 4.5
const TURN = 1.2
const KEYS = {
  w: [0, 1], arrowup: [0, 1], s: [0, -1], arrowdown: [0, -1], a: [-1, 0], arrowleft: [-1, 0], d: [1, 0], arrowright: [1, 0],
  q: ['turn', -1], e: ['turn', 1], '+': ['zoom', 1], '=': ['zoom', 1], '-': ['zoom', -1],
}
const point = new Vector3()

// Moves the camera, and keeps the name plates and the minimap in step with it
export default function Pilot({ ref, kingdoms, selected, labels, minimap, focus, journey, stick, parked }) {
  const controls = useRef(null)
  const pressed = useRef(new Set())
  const shown = useRef(selected)
  const resting = useRef(parked)
  const camera = useThree((state) => state.camera)
  const portrait = useThree(({ size }) => size.width < size.height)

  const goHome = (seconds = 0.5, aside = false) => {
    Object.assign(controls.current, { smoothTime: seconds })
    controls.current.setLookAt(...(aside ? ASIDE : HOME)[portrait ? 'tall' : 'wide'], seconds > 0 && !prefersReducedMotion())
  }
  const spot = (id) => toWorld(...placeOf(kingdoms.find((kingdom) => kingdom.id === id)))
  useImperativeHandle(ref, () => ({
    goHome,
    plan: (from, to) => {
      const [eye, look] = [controls.current.getPosition(new Vector3()), controls.current.getTarget(new Vector3())]
      return createFlight({ view: [...eye, ...look], from: spot(from), to: spot(to), portrait })
    },
    // The way back: from the gate of a kingdom to the whole table
    // The kingdom closest to the middle of the view
    nearest: () => {
      const target = controls.current.getTarget(new Vector3())
      const far = ({ id }) => Math.hypot(spot(id)[0] - target.x, spot(id)[1] - target.z)
      return kingdoms.toSorted((a, b) => far(a) - far(b))[0].id
    },
    standAt: (id) => controls.current.setLookAt(...arrivalPose(spot(id), portrait, 1), false),
  }))

  useEffect(() => {
    controls.current.setBoundary(BOUNDS)
  }, [])

  useEffect(() => {
    resting.current = parked
  }, [parked])

  // At the start, and when a phone is turned
  useEffect(() => {
    Object.assign(camera, { fov: portrait ? 55 : 42 }).updateProjectionMatrix()
    controls.current.setLookAt(...HOME[portrait ? 'tall' : 'wide'], false)
  }, [camera, portrait])

  useEffect(() => {
    const kingdom = kingdoms.find(({ id }) => id === selected)
    // Coming back to the table keeps the selection, but not its close view
    const changed = shown.current !== selected
    if (!journey.current) shown.current = selected
    if (!kingdom || journey.current || !changed || resting.current) return
    Object.assign(controls.current, { smoothTime: 0.45 })
    const [x, z] = toWorld(...placeOf(kingdom))
    // Leaves room for the parchment: on the right on wide screens, at the bottom on phones
    const [side, down] = portrait ? [0, 0.7] : [0.75, 0]
    controls.current.setLookAt(x + side, 3.1, z + down + 3.1, x + side, 0.5, z + down, !prefersReducedMotion())
  }, [selected, kingdoms, portrait, journey])

  useEffect(() => {
    const keys = pressed.current
    const busy = (target) => document.querySelector('dialog[open]') || /^(INPUT|SELECT|TEXTAREA)$/.test(target.tagName)
    const down = (event) => {
      const key = event.key.toLowerCase()
      if (!KEYS[key] || resting.current || journey.current || event.ctrlKey || event.metaKey || event.altKey || busy(event.target)) return
      event.preventDefault()
      keys.add(key)
    }
    const up = (event) => keys.delete(event.key.toLowerCase())
    const clear = () => keys.clear()
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', clear)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', clear)
    }
  }, [journey])

  useFrame(({ camera, size }, delta) => {
    const camControls = controls.current
    const step = Math.min(delta, 0.1)
    const trip = journey.current
    Object.assign(camControls, { enabled: !trip })
    if (trip) {
      const { eye, look } = trip.flight.sample(trip.t, trip.push)
      camControls.setLookAt(eye.x, eye.y, eye.z, look.x, look.y, look.z, false)
      camControls.update(0)
    } else for (const key of pressed.current) {
      const [kind, amount] = KEYS[key]
      if (kind === 'turn') camControls.rotate(amount * TURN * step, 0, true)
      else if (kind === 'zoom') camControls.dolly(amount * PAN * step, true)
      else {
        if (kind) camControls.truck(kind * PAN * step, 0, true)
        if (amount) camControls.forward(amount * PAN * step, true)
      }
    }

    if (stick.current && !trip) {
      camControls.truck(stick.current.x * PAN * step, 0, true)
      camControls.forward(-stick.current.y * PAN * step, true)
    }

    camera.updateMatrixWorld()
    for (const { id, capital, position } of kingdoms) {
      const node = labels.current[id]
      if (!node) continue
      const [x, z] = toWorld(...placeOf({ position }))
      point.set(x, LAND + (capital ? 1.56 : 1.2), z).project(camera)
      const hidden = point.z > 1
      const y = ((1 - point.y) / 2) * size.height
      node.style.setProperty('transform', `translate(${((point.x + 1) / 2) * size.width}px, ${id === selected ? Math.max(y, 48) : y}px) translate(-50%, -100%)`)
      node.style.setProperty('opacity', hidden ? '0' : '1')
    }

    camControls.getTarget(focus)
    const map = minimap.current
    if (map) {
      map.style.setProperty('--x', `${(focus.x / SIZE.width + 0.5) * 100}%`)
      map.style.setProperty('--y', `${(focus.z / SIZE.depth + 0.5) * 100}%`)
      map.style.setProperty('--turn', `${-camControls.azimuthAngle}rad`)
    }
  })

  return (
    <CameraControls
      ref={controls}
      minDistance={2.4}
      maxDistance={14}
      minPolarAngle={0.25}
      maxPolarAngle={1.25}
      minAzimuthAngle={portrait ? -1.7 : -1.1}
      maxAzimuthAngle={portrait ? 1.7 : 1.1}
      mouseButtons={MOUSE}
      touches={TOUCHES}
    />
  )
}
