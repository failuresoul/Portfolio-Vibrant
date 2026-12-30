// Loads content/*.json, removes every "TODO: ..." value and builds the realm, so missing facts never reach the browser.
import { readFileSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { parseAssets } from './assets.mjs'
import { buildRealm } from '../src/lib/realm.js'
import { readmeToHtml } from './readme.mjs'

const root = resolve(import.meta.dirname, '..')
const contentDir = join(root, 'content')
const README_FILE = 'readmes.json'
const contentFiles = () => readdirSync(contentDir).filter((name) => name.endsWith('.json') && name !== README_FILE)

const isTodo = (value) => typeof value === 'string' && value.startsWith('TODO')

export function strip(value, path, todos) {
  if (isTodo(value)) {
    todos.push(`${path}: ${value.replace(/^TODO:?\s*/, '')}`)
    return null
  }
  if (Array.isArray(value)) {
    return value.map((item, i) => strip(item, `${path}[${item?.slug ?? item?.id ?? i}]`, todos)).filter((item) => item !== null)
  }
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, strip(item, `${path}.${key}`, todos)]))
  }
  return value
}

export function loadRealm() {
  const todos = []
  const content = {}
  for (const file of contentFiles()) {
    const name = file.replace('.json', '')
    content[name] = strip(JSON.parse(readFileSync(join(contentDir, file), 'utf8')), name, todos)
  }
  const { realm, todos: realmTodos } = buildRealm(content)
  return { realm, todos: [...todos, ...realmTodos] }
}

const readReadmes = () => JSON.parse(readFileSync(join(contentDir, README_FILE), 'utf8'))

// `import realm from 'virtual:realm'` is the finished realm. `import readmes from 'virtual:readmes'` maps a repo name to
// a function that loads its README as safe HTML, so each one is a separate file that is only downloaded when needed.
export function realmPlugin() {
  const ids = /^virtual:(realm|assets|readmes|readme\/.+)$/
  return {
    name: 'lantern-realm',
    resolveId: (source) => (ids.test(source) ? `\0${source}` : undefined),
    load(source) {
      if (!source.startsWith('\0virtual:')) return undefined
      const id = source.slice('\0virtual:'.length)
      if (id === 'realm') {
        for (const file of contentFiles()) this.addWatchFile(join(contentDir, file))
        return `export default ${JSON.stringify(loadRealm().realm)}`
      }
      if (id === 'assets') {
        this.addWatchFile(join(root, 'ASSETS.md'))
        const groups = parseAssets(readFileSync(join(root, 'ASSETS.md'), 'utf8'))
        const tools = Object.keys(JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).dependencies)
        return `export const groups = ${JSON.stringify(groups)}\nexport const tools = ${JSON.stringify(tools)}`
      }
      const readmes = readReadmes()
      if (id === 'readmes') {
        const entries = Object.keys(readmes).map((repo) => `${JSON.stringify(repo)}: () => import(${JSON.stringify(`virtual:readme/${repo}`)})`)
        return `export default { ${entries.join(', ')} }`
      }
      const repo = id.slice('readme/'.length)
      return `export default ${JSON.stringify(readmeToHtml(readmes[repo], repo))}`
    },
  }
}
