import { battleMeta } from './battleMeta.js'

// One plain sentence about what a kingdom really holds, built only from the content files
export function kingdomSummary(kingdom, realm) {
  if (kingdom.origin) {
    const [{ degree, school }] = realm.education
    return `${degree}, ${school}.`
  }
  const projects = kingdom.projects.map((slug) => realm.projects.find((project) => project.slug === slug))
  if (projects.length === 1) return projects[0].oneLiner
  if (projects.length > 1) {
    const names = projects.slice(0, 3).map(({ title }) => title)
    return `${projects.length} projects, including ${names.slice(0, -1).join(', ')} and ${names.at(-1)}.`
  }
  const battles = realm.battles.filter(({ id }) => kingdom.publications.includes(id))
  const described = battles.find(({ summary }) => summary)
  if (described) return described.summary
  return battles.map((battle) => `${battle.title} (${battleMeta(battle)})`).join('. ') + '.'
}
