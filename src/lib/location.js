import realm, { getBattle, getKingdom, getProject } from './content.js'

const PLACES = {
  '/': realm.name,
  '/realm': 'The realm',
  '/armory': 'The armory',
  '/council': 'The council',
  '/chronicle': 'The chronicle',
  '/credits': 'Credits',
  '/simple': 'Simple version',
  '/dev/ui': 'UI kit',
}

// The name shown in the HUD for the current page
export function locationName(pathname) {
  const path = pathname.replace(/(.)\/$/, '$1')
  const [, section, id] = path.split('/')
  const place = {
    kingdom: () => getKingdom(id)?.name,
    works: () => getProject(id)?.title,
    battle: () => getBattle(id) && 'Battle report',
  }[section]?.()
  return PLACES[path] ?? place ?? 'Lost in the fog'
}
