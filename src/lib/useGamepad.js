import { useEffect, useRef } from 'react'

const BUTTONS = { 0: 'accept', 1: 'back', 9: 'menu' }
const DEAD_ZONE = 0.2

// Optional gamepad: the left stick is written to `stick` ({ x, y }), and buttons call onPress('accept' | 'back' | 'menu').
// Nothing runs until a gamepad is connected.
export function useGamepad(stick, onPress) {
  const press = useRef(onPress)
  useEffect(() => {
    press.current = onPress
  })
  useEffect(() => {
    let frame = 0
    let held = new Set()
    const poll = () => {
      const pad = navigator.getGamepads().find(Boolean)
      if (!pad) {
        stick.current = null
        frame = 0
        return
      }
      const [x, y] = pad.axes.map((value) => (Math.abs(value) < DEAD_ZONE ? 0 : value))
      stick.current = x || y ? { x, y } : null
      const down = new Set(Object.keys(BUTTONS).filter((index) => pad.buttons[index]?.pressed))
      for (const index of down) if (!held.has(index)) press.current(BUTTONS[index])
      held = down
      frame = requestAnimationFrame(poll)
    }
    const start = () => {
      frame ||= requestAnimationFrame(poll)
    }
    window.addEventListener('gamepadconnected', start)
    if (navigator.getGamepads?.().find(Boolean)) start()
    return () => {
      window.removeEventListener('gamepadconnected', start)
      cancelAnimationFrame(frame)
    }
  }, [stick])
}
