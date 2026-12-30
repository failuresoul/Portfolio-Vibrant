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
    code: [
      ...(project.repo ? [{ label: project.repoLabel ?? 'Source code', url: repoUrl(project.repo) }] : []),
      ...(project.moreRepos ?? []).map(({ label, repo }) => ({ label, url: repoUrl(repo) })),
    ],
  }
}

function buildArmory(projects, groups, { aliases, exclude }) {
  const weapons = new Map()
  for (const { slug, title, stack } of projects) {
    for (const item of stack.filter((name) => !exclude.includes(name))) {
      const name = aliases[item] ?? item
      if (!weapons.has(name)) weapons.set(name, { name, projects: [] })
      weapons.get(name).projects.push({ slug, title })
    }
  }
  const all = [...weapons.values()].sort((a, b) => b.projects.length - a.projects.length || a.name.localeCompare(b.name))
  const groupOf = (name) => groups.find(({ items }) => items.includes(name))?.label ?? 'Other tools'
  return [...groups.map(({ label }) => label), 'Other tools']
    .map((label) => ({ label, skills: all.filter(({ name }) => groupOf(name) === label) }))
    .filter(({ skills }) => skills.length > 0)
}

function buildSeasons({ projects, experience, achievements, education }, todos) {
  const events = [
    ...projects.map(({ slug, title, oneLiner, period }) => ({
      id: slug, type: 'Project', title, text: oneLiner, date: period, link: `/works/${slug}`,
    })),
    ...education.map(({ degree, school, start }) => ({ id: degree, type: 'Education', title: degree, text: school, date: start })),
    ...experience.map(({ title, org, start }) => ({ id: org, type: 'Club', title, text: org, date: start })),
    ...achievements.map(({ title, event, year }) => ({ id: event, type: 'Award', title, text: event, date: year })),
  ].flatMap(({ date, ...event }) => {
    const start = parseDate(date)
    if (!start) {
      todos.push(`chronicle: no date for ${event.title}`)
      return []
    }
    return [{ ...event, ...start, season: seasonName(start.month) }]
  })
  const years = [...new Set(events.map(({ year }) => year))].sort((a, b) => b - a)
  return years.map((year) => ({
    year,
    events: events.filter((event) => event.year === year).sort((a, b) => order(b) - order(a)),
  }))
}

export function buildRealm(content) {
  const todos = []
  const { 'realm.config': config, resume, experience, achievements, publications } = content
  const { kingdoms: kingdomConfig, demos, skillOrder, armory, supervisors, ...site } = config
  const allSlugs = new Set(content.projects.map(({ slug }) => slug))
  // A project without a one-line description is a draft and stays hidden
  const projects = content.projects.filter(({ oneLiner }) => oneLiner).map((item) => buildProject(item, demos[item.slug]))
  const skillGroups = skillOrder.map((label) => resume.home.skills.find((group) => group.label === label)).filter(Boolean)

  const kingdoms = kingdomConfig.map((kingdom) => {
    for (const slug of kingdom.projects) {
      if (!allSlugs.has(slug)) todos.push(`realm.config[${kingdom.id}]: project "${slug}" does not exist`)
    }
    for (const id of kingdom.publications) {
      if (!publications.some((item) => item.id === id)) todos.push(`realm.config[${kingdom.id}]: publication "${id}" does not exist`)
    }
    const own = {
      projects: projects.filter(({ slug }) => kingdom.projects.includes(slug)).map(({ slug }) => slug),
      publications: publications.filter(({ id }) => kingdom.publications.includes(id)).map(({ id }) => id),
    }
    own.projects.sort((a, b) => kingdom.projects.indexOf(a) - kingdom.projects.indexOf(b))
    // Earliest known date of the kingdom's work
    const dates = [
      ...(kingdom.origin ? [resume.education[0].start] : []),
      ...projects.filter(({ slug }) => own.projects.includes(slug)).map(({ period }) => period),
      ...publications.filter(({ id }) => own.publications.includes(id)).map(({ year }) => year),
    ].map((date) => parseDate(date)).filter(Boolean).sort((a, b) => order(a) - order(b))
    if (!dates.length) todos.push(`realm.config[${kingdom.id}]: no project or publication has a date`)
    const [first] = dates
    return { ...kingdom, ...own, since: first ? { year: first.year, season: seasonName(first.month) } : null }
  })

  const battles = publications.flatMap((item) => {
    const kingdom = kingdoms.find((entry) => entry.publications.includes(item.id))
    if (!kingdom) {
      todos.push(`battles: publication "${item.id}" is not linked to a kingdom, so it is hidden`)
      return []
    }
    return [{ ...item, kingdom: kingdom.id }]
  })
  for (const { slug } of projects) {
    if (!kingdoms.some((kingdom) => kingdom.projects.includes(slug))) todos.push(`works: project "${slug}" is not linked to a kingdom`)
  }

  const names = [...new Set(battles.flatMap(({ authors }) => authors))].filter((name) => name !== resume.name)
  const credits = {
    coAuthors: names.map((name) => ({
      name,
      battles: battles.filter(({ authors }) => authors.includes(name)).map(({ id, title }) => ({ id, title })),
    })),
    supervisors,
  }

  const realm = {
    ...site,
    name: resume.name,
    contact: resume.home.contact.details.filter(({ label }) => ['Email', 'LinkedIn', 'GitHub'].includes(label)),
    education: resume.education,
    experience,
    achievements,
    skillGroups,
    projects,
    kingdoms,
    battles,
    armory: buildArmory(projects, skillGroups, armory),
    seasons: buildSeasons({ projects, experience, achievements, education: resume.education }, todos),
    credits,
  }
  return { realm, todos }
}
