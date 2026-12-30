import readmes from 'virtual:readmes'

export const hasReadme = (repo) => Boolean(readmes[repo])
export const loadReadme = async (repo) => (await readmes[repo]()).default
