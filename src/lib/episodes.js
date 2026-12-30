import { battleParts } from './battleMeta.js'
import realm, { getBattle, getKingdom, getProject } from './content.js'

const PAPER_LINKS = { pdf: 'Paper (PDF)', arxiv: 'arXiv', code: 'Source code', slides: 'Slides' }
const PROJECT_LINKS = { demo: 'Demo', paper: 'Paper', video: 'Video' }
const named = (labels, links) => Object.entries(labels).flatMap(([key, label]) => (links?.[key] ? [{ label, url: links[key] }] : []))

export const watchedId = (kingdom, slug) => `${kingdom.id}/${slug}`

// Gives projects and papers the same shape. Unknown facts stay empty, and the pages leave them out.
function build(kingdom, { slug, kind, ref }, number) {
  const shared = { slug, kind, ref, number, watchedId: watchedId(kingdom, slug) }
  if (kind === 'paper') {
    const paper = getBattle(ref)
    return {
      ...shared,
      link: paper.link,
      title: paper.title,
      oneLiner: paper.summary,
      meta: battleParts(paper),
      topics: paper.tags,
      links: named(PAPER_LINKS, paper.links),
    }
  }
  const project = getProject(ref)
  const { title, oneLiner, year, stack, problem, approach, result, highlights, role, period, demo, code, links } = project
  return {
    ...shared,
    link: project.link,
    title, oneLiner, problem, approach, result, highlights, role, period, stack,
    meta: [year, ...stack.slice(0, 3)].filter(Boolean),
    links: [...(demo?.links ?? []), ...named(PROJECT_LINKS, links), ...code],
    note: demo?.note,
  }
}

export const getEpisodes = (kingdom) => kingdom.episodes.map((episode, i) => build(kingdom, episode, i + 1))

// The episode with its neighbours, or undefined
export function getEpisode(kingdomId, slug) {
  const kingdom = getKingdom(kingdomId)
  const episodes = kingdom ? getEpisodes(kingdom) : []
  const index = episodes.findIndex((episode) => episode.slug === slug)
  return index < 0 ? undefined : { kingdom, episode: episodes[index], next: episodes[index + 1], total: episodes.length }
}

export const seasonsOf = () => realm.kingdoms.map(({ id, episodes }) => ({ id, slugs: episodes.map(({ slug }) => slug) }))
