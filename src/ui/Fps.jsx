import { useEffect, useRef } from 'react'

// A small frame counter for development
export default function Fps() {
  const text = useRef(null)
  useEffect(() => {
    let frames = 0
    let since = performance.now()
    let frame = requestAnimationFrame(function count(now) {
      frames += 1
      if (now - since > 500) {
        text.current.textContent = `${Math.round((frames * 1000) / (now - since))} fps`
        frames = 0
        since = now
      }
      frame = requestAnimationFrame(count)
    })
    return () => cancelAnimationFrame(frame)
  }, [])
  return <output ref={text} style={{ position: 'fixed', left: 8, bottom: 8, zIndex: 50, padding: '2px 8px', background: '#000', color: '#fff' }} />
}
