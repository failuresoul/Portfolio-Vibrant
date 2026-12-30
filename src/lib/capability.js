// Picks the default graphics quality. Unknown values (deviceMemory is Chromium only) never raise it to 'high'.
export function pickQuality({ webgl2, reducedMotion, saveData, memory, width }) {
  // Small screens get the 2D map until the 3D scene can be panned by touch: its labels overlap there
  if (!webgl2 || reducedMotion || saveData || memory <= 2 || width < 768) return '2d'
  if (memory <= 4) return 'low'
  if (memory >= 8 && width >= 1280) return 'high'
  return 'medium'
}

function hasWebGL2() {
  try {
    // Software rendering counts as "no", because it is too slow for the 3D map
    const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true })
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    return Boolean(gl)
  } catch {
    return false
  }
}

export const detectQuality = () =>
  pickQuality({
    webgl2: hasWebGL2(),
    reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    saveData: Boolean(navigator.connection?.saveData),
    memory: navigator.deviceMemory,
    width: window.innerWidth,
  })
