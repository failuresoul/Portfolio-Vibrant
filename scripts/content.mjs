// Loads content/*.json, removes every "TODO: ..." value and builds the realm, so missing facts never reach the browser.
import { readFileSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { buildRealm } from '../src/lib/realm.js'

const contentDir = resolve(import.meta.dirname, '..', 'content')
const contentFiles = () => readdirSync(contentDir).filter((name) => name.endsWith('.json'))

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

// Makes the finished realm available as `import realm from 'virtual:realm'`
export function realmPlugin() {
  const id = '\0virtual:realm'
  return {
    name: 'lantern-realm',
    resolveId: (source) => (source === 'virtual:realm' ? id : undefined),
    load(source) {
      if (source !== id) return undefined
      for (const file of contentFiles()) this.addWatchFile(join(contentDir, file))
      return `export default ${JSON.stringify(loadRealm().realm)}`
    },
  }
}
