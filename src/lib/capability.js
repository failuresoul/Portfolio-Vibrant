import { prefersReducedMotion } from './motion.js'

// Picks the default graphics quality. Unknown values (deviceMemory is Chromium only) never raise it to 'high'.
export function pickQuality({ webgl2, reducedMotion, saveData, memory, width }) {
  if (!webgl2 || reducedMotion || saveData || memory <= 2) return '2d'
  if (memory <= 4) return 'low'
  // Phones have the pixels but not the cooling for 'high'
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
    reducedMotion: prefersReducedMotion(),
    saveData: Boolean(navigator.connection?.saveData),
    memory: navigator.deviceMemory,
    width: window.innerWidth,
  })
