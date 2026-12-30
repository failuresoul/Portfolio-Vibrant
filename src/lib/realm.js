// Turns the content files into one `realm` object. Pure, so the build script and the tests can use it too.
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const SEASONS = ['Winter', 'Spring', 'Summer', 'Autumn']

// Reads the start of "Nov 2026 – Present", "Jul 2025" or 2026. The month is null when only the year is known.
export function parseDate(text) {
  const match = /(?:([A-Z][a-z]{2}) )?(\d{4})/.exec(text ?? '')
  if (!match) return null
  const month = MONTHS.indexOf(match[1])
  return { year: Number(match[2]), month: month < 0 ? null : month }
}

const order = ({ year, month }) => year * 12 + (month ?? 0)
const seasonName = (month) => (month === null ? null : SEASONS[Math.floor(((month + 1) % 12) / 3)])
const repoUrl = (repo) => `https://github.com/failuresoul/${repo}`

function buildProject(project, demo) {
  return {
    ...project,
    demo: demo ?? null,
    year: parseDate(project.period)?.year ?? null,
    code: [
      ...(project.repo ? [{ label: project.repoLabel ?? 'Source code', url: repoUrl(project.repo) }] : []),
      ...(project.moreRepos ?? []).map(({ label, repo }) => ({ label, url: repoUrl(repo) })),
    ],
  }
}

function buildArmory(projects, groups, { aliases, exclude }) {
  const weapons = new Map()
  for (const { slug, title, link, stack } of projects) {
    for (const item of stack.filter((name) => !exclude.includes(name))) {
      const name = aliases[item] ?? item
      if (!weapons.has(name)) weapons.set(name, { name, projects: [] })
      weapons.get(name).projects.push({ slug, title, link, kingdom: link.split('/')[2] })
    }
  }
  const all = [...weapons.values()].sort((a, b) => b.projects.length - a.projects.length || a.name.localeCompare(b.name))
  const groupOf = (name) => groups.find(({ items }) => items.includes(name))?.label ?? 'Other tools'
  return [...groups.map(({ label }) => label), 'Other tools']
    .map((label) => ({ label, skills: all.filter(({ name }) => groupOf(name) === label) }))
    .filter(({ skills }) => skills.length > 0)
}

function buildSeasons({ projects, battles, experience, achievements, education }, todos) {
  const events = [
    ...projects.map(({ slug, title, oneLiner, period, link }) => ({
      id: slug, type: 'Project', title, text: oneLiner, date: period, link,
    })),
    ...battles.map(({ id, title, year, venue, link }) => ({ id: `paper ${id}`, type: 'Paper', title, text: venue, date: year, link })),
    ...education.map(({ degree, school, start }) => ({ id: degree, type: 'Education', title: degree, text: school, date: start })),
    ...experience.map(({ title, org, start }) => ({ id: org, type: 'Club', title, text: org, date: start })),
    ...achievements.map(({ title, event, year }) => ({ id: event, type: 'Award', title, text: event, date: year })),
  ].flatMap(({ date, ...event }) => {
    const start = parseDate(date)
    if (!start) {
      todos.push(`chronicle: no date for ${event.title}`)
      return []
    }
    // December belongs to the winter that ends in the next year, but keeps its own year here
    const when = start.month === null ? `${start.year}` : `${MONTHS[start.month]} ${start.year}`
    return [{ ...event, ...start, when, season: seasonName(start.month) }]
  })
  // One panel per season, newest first. Events with only a year come after the seasons of that year.
  const panels = new Map()
  for (const event of events.toSorted((a, b) => b.year - a.year || (b.month ?? -1) - (a.month ?? -1))) {
    const key = `${event.season} ${event.year}`
    if (!panels.has(key)) panels.set(key, { year: event.year, season: event.season, events: [] })
    panels.get(key).events.push(event)
  }
  return [...panels.values()]
}

export function buildRealm(content) {
  const todos = []
  const { 'realm.config': config, resume, experience, achievements, publications, now } = content
  const { kingdoms: kingdomConfig, demos, skillOrder, armory, supervisors, ...site } = config
  const allSlugs = new Set(content.projects.map(({ slug }) => slug))
  // A project without a one-line description is a draft and stays hidden
  const described = content.projects.filter(({ oneLiner }) => oneLiner).map((item) => buildProject(item, demos[item.slug]))
  const skillGroups = skillOrder.map((label) => resume.home.skills.find((group) => group.label === label)).filter(Boolean)

  const kingdoms = kingdomConfig.map((kingdom) => {
    for (const slug of kingdom.projects) {
      if (!allSlugs.has(slug)) todos.push(`realm.config[${kingdom.id}]: project "${slug}" does not exist`)
    }
    for (const id of kingdom.publications) {
      if (!publications.some((item) => item.id === id)) todos.push(`realm.config[${kingdom.id}]: publication "${id}" does not exist`)
    }
    const own = {
      projects: described.filter(({ slug }) => kingdom.projects.includes(slug)).map(({ slug }) => slug),
      publications: publications.filter(({ id }) => kingdom.publications.includes(id)).map(({ id }) => id),
    }
    own.projects.sort((a, b) => kingdom.projects.indexOf(a) - kingdom.projects.indexOf(b))
    // Earliest known date of the kingdom's work
    const dates = [
      ...(kingdom.origin ? [resume.education[0].start] : []),
      ...described.filter(({ slug }) => own.projects.includes(slug)).map(({ period }) => period),
      ...publications.filter(({ id }) => own.publications.includes(id)).map(({ year }) => year),
    ].map((date) => parseDate(date)).filter(Boolean).sort((a, b) => order(a) - order(b))
    if (!dates.length) todos.push(`realm.config[${kingdom.id}]: no project or publication has a date`)
    const [first] = dates
    // Every project and paper is one episode. A paper that shares its name with a project gets a longer address.
    const episodes = [
      ...own.projects.map((slug) => ({ slug, kind: 'project', ref: slug })),
      ...own.publications.map((id) => ({ slug: own.projects.includes(id) ? `${id}-paper` : id, kind: 'paper', ref: id })),
    ]
    return { ...kingdom, ...own, episodes, since: first ? { year: first.year, season: seasonName(first.month) } : null }
  })

  const linkOf = (kind, ref) => {
    for (const { id, episodes } of kingdoms) {
      const episode = episodes.find((item) => item.kind === kind && item.ref === ref)
      if (episode) return kind === 'paper' ? `/battle/${ref}` : `/kingdom/${id}/${episode.slug}`
    }
    return null
  }
  const projects = described.map((project) => ({ ...project, link: linkOf('project', project.slug) }))

  const battles = publications.flatMap((item) => {
    const kingdom = kingdoms.find((entry) => entry.publications.includes(item.id))
    if (!kingdom) {
      todos.push(`battles: publication "${item.id}" is not linked to a kingdom, so it is hidden`)
      return []
    }
    // The project behind the paper has the same repo. It brings the problem, the method and the results.
    const project = projects.find(({ code }) => code.some(({ url }) => url === item.links.code))
    if (!project) todos.push(`battles[${item.id}]: no project with the same repo, so the problem and the method are hidden`)
    return [{
      ...item,
      kingdom: kingdom.id,
      episode: kingdom.episodes.find(({ kind, ref }) => kind === 'paper' && ref === item.id).slug,
      project: project?.slug ?? null,
      link: linkOf('paper', item.id),
    }]
  })
  for (const { slug } of projects) {
    if (!kingdoms.some((kingdom) => kingdom.projects.includes(slug))) todos.push(`works: project "${slug}" is not linked to a kingdom`)
  }

  const names = [...new Set(battles.flatMap(({ authors }) => authors))].filter((name) => name !== resume.name)
  const credits = {
    coAuthors: names.map((name) => ({
      name,
      battles: battles.filter(({ authors }) => authors.includes(name)).map(({ id, title, link }) => ({ id, title, link })),
    })),
    supervisors,
  }

  const realm = {
    ...site,
    name: resume.name,
    contact: resume.home.contact.details.filter(({ label }) => ['Email', 'LinkedIn', 'GitHub'].includes(label)),
    links: [
      ...resume.home.links.filter(({ href }) => href).map(({ label, href }) => ({ label, href, value: href.replace(/^(mailto:|https:\/\/(www\.)?)|\/$/g, '') })),
      { label: 'Professional site', href: site.simpleVersion, value: site.simpleVersion.replace('https://', '') },
    ],
    now,
    education: resume.education,
    experience,
    achievements,
    skillGroups,
    projects,
    kingdoms,
    battles,
    armory: buildArmory(projects, skillGroups, armory),
    seasons: buildSeasons({ projects, battles, experience, achievements, education: resume.education }, todos),
    credits,
  }
  return { realm, todos }
}
