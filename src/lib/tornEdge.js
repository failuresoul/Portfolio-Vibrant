// A clip-path with uneven edges, like torn paper. The same seed always gives the same shape.
export function tornEdge(seed = 1, depth = 7) {
  let state = seed * 9973
  const random = () => {
    state = (state * 16807) % 2147483647
    return state / 2147483647
  }
  const along = Array.from({ length: 34 }, (_, i) => (i / 34) * 100)
  const bite = () => (random() < 0.12 ? depth * 1.6 : depth * random()).toFixed(1)
  const at = (value) => `${(value + random() * 1.6).toFixed(1)}%`
  const points = [
    ...along.map((x) => `${at(x)} ${bite()}px`),
    ...along.map((y) => `calc(100% - ${bite()}px) ${at(y)}`),
    ...along.map((x) => `${at(98 - x)} calc(100% - ${bite()}px)`),
    ...along.map((y) => `${bite()}px ${at(98 - y)}`),
  ]
  return `polygon(${points.join(', ')})`
}
