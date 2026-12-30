import realm, { getKingdom } from './content.js'
import { getEpisode } from './episodes.js'
import { kingdomSummary } from './kingdomSummary.js'

const HOME = `Software projects by ${realm.name}, CSE undergraduate at KUET, explored as a medieval realm. Full-stack, mobile and robotics work with case studies and code.`
const PAGES = {
  '/': [`${realm.name} | ${realm.title}`, HOME],
  '/realm': ['The realm', `A map of seven kingdoms. Each one holds real projects, papers or studies by ${realm.name}.`],
  '/armory': ['Skills by project', `The languages, frameworks and tools ${realm.name} has used, and the projects that used them.`],
  '/council': ['About and contact', realm.intro],
  '/chronicle': ['Timeline', `Projects, papers, studies, clubs and awards of ${realm.name}, by season.`],
  '/credits': ['Credits', `The people, tools and assets behind the work of ${realm.name} and this site.`],
}

// Where a project or paper lives, for every episode of every kingdom
const EPISODES = realm.kingdoms.flatMap((kingdom) => kingdom.episodes.map(({ slug }) => getEpisode(kingdom.id, slug)))

// Title and description of a page, or null when the address does not exist
export function pageMeta(pathname) {
  const path = pathname.replace(/(.)\/$/, '$1')
  const page = (title, description) => ({ path, title: path === '/' ? title : `${title} | ${realm.name}`, description })
  if (Object.hasOwn(PAGES, path)) return page(...PAGES[path])
  const kingdom = getKingdom(/^\/kingdom\/([^/]+)$/.exec(path)?.[1])
  if (kingdom) return page(kingdom.plain, `${kingdomSummary(kingdom, realm)} ${kingdom.name}, season ${kingdom.season} of ${realm.title}.`)
  const found = EPISODES.find(({ episode }) => episode.link === path)
  if (!found) return null
  const { title, oneLiner, meta } = found.episode
  return page(title, oneLiner ?? [title, ...meta].join('. ') + '.')
}

export const PATHS = [...Object.keys(PAGES), ...realm.kingdoms.map(({ id }) => `/kingdom/${id}`), ...EPISODES.map(({ episode }) => episode.link)]
export const LOST = { title: `Lost in the fog | ${realm.title}`, description: HOME }
