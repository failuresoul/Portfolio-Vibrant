import content from 'virtual:content'

export const { realm, resume, experience, achievements, publications } = content

export const contact = resume.home.contact.details.filter(({ label }) => ['Email', 'LinkedIn', 'GitHub'].includes(label))

export const skills = realm.skillOrder.map((label) => resume.home.skills.find((group) => group.label === label))

const repoUrl = (repo) => `https://github.com/failuresoul/${repo}`

const projects = content.projects
  .filter(({ oneLiner }) => oneLiner)
  .map((project) => ({
    ...project,
    demo: realm.demos[project.slug] ?? null,
    code: [
      ...(project.repo ? [{ label: project.repoLabel ?? 'Source code', url: repoUrl(project.repo) }] : []),
      ...(project.moreRepos ?? []).map(({ label, repo }) => ({ label, url: repoUrl(repo) })),
    ],
  }))

export const getProject = (slug) => projects.find((project) => project.slug === slug)
export const getProjects = (slugs) => slugs.map(getProject).filter(Boolean)
export const getPublications = (ids) => ids.map((id) => publications.find((item) => item.id === id)).filter(Boolean)
export const getKingdom = (id) => realm.kingdoms.find((kingdom) => kingdom.id === id)
export const getKingdomOf = (slug) => realm.kingdoms.find((kingdom) => kingdom.projects.includes(slug))
