// The real status of a paper, and the war seal that stands for it. An unknown status has no seal.
const SEALS = {
  Published: ['victory', 'Victory sealed'],
  Accepted: ['victory', 'Victory sealed'],
  'Under review': ['siege', 'Siege ongoing'],
  'In preparation': ['march', 'March planned'],
  'Shared task': ['tourney', 'Tournament entered'],
}

export function warStatus(status) {
  const seal = SEALS[status]
  return seal ? { kind: seal[0], title: seal[1], plain: status } : null
}
