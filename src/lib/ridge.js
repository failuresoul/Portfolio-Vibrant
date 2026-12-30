import { seeded } from '../scenes/random.js'

// An SVG path of a mountain ridge, filled down to the bottom. `rough` is the height of the peaks.
export function ridge(seed, { width = 1200, height = 300, base = 0.5, rough = 0.4, steps = 14 }) {
  const random = seeded(seed)
  const points = Array.from({ length: steps * 2 + 1 }, (_, i) => {
    const y = height * (1 - base) - (i % 2 ? 0.45 + random() * 0.55 : random() * 0.3) * height * rough
    return `${((i / (steps * 2)) * width).toFixed(0)} ${y.toFixed(0)}`
  })
  return `M0 ${height}L${points.join('L')}L${width} ${height}Z`
}

export const hash = (text) => [...text].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) % 100003, 7)
