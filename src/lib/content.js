import realm from 'virtual:realm'

export default realm

export const getProject = (slug) => realm.projects.find((project) => project.slug === slug)
export const getProjects = (slugs) => slugs.map(getProject).filter(Boolean)
export const getBattle = (id) => realm.battles.find((battle) => battle.id === id)
export const getKingdom = (id) => realm.kingdoms.find((kingdom) => kingdom.id === id)
export const getKingdomOf = (slug) => realm.kingdoms.find((kingdom) => kingdom.projects.includes(slug))
