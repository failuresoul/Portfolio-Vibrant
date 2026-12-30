import { battleParts } from './battleMeta.js'
import { kingdomSummary } from './kingdomSummary.js'

const paperLine = (paper) => `${paper.title}: ${battleParts(paper).join(', ')}.`

// "Previously in the realm": up to three lines, all taken from the content files
export function kingdomRecap(kingdom, realm) {
  if (kingdom.origin) return [kingdomSummary(kingdom, realm), ...realm.achievements.map(({ text }) => text)].slice(0, 3)

  const projects = kingdom.projects.map((slug) => realm.projects.find((project) => project.slug === slug))
  const papers = kingdom.publications.map((id) => realm.battles.find((battle) => battle.id === id))
  const summary = kingdomSummary(kingdom, realm)
  if (projects.length > 1) return [summary, ...projects.flatMap(({ title, result }) => (result ? [`${title}: ${result}`] : []))].slice(0, 3)
  if (projects.length === 1) return [summary, ...projects[0].highlights].slice(0, 3)
  const described = papers.some((paper) => paper.summary)
  const topics = [...new Set(papers.flatMap(({ tags }) => tags))]
  return [...(described ? [summary] : []), ...papers.map(paperLine), `${topics.length > 1 ? 'Topics' : 'Topic'}: ${topics.join(', ')}.`].slice(0, 3)
}
