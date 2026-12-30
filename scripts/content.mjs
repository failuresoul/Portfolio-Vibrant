// Loads content/*.json and removes every "TODO: ..." value, so missing facts never reach the browser.
import { readFileSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'

export const contentDir = resolve(import.meta.dirname, '..', 'content')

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

export function loadContent() {
  const todos = []
  const content = {}
  for (const file of readdirSync(contentDir).filter((name) => name.endsWith('.json'))) {
    const name = file.replace('.json', '')
    content[name] = strip(JSON.parse(readFileSync(join(contentDir, file), 'utf8')), name, todos)
  }
  return { content, todos }
}

// Makes the cleaned content available as `import content from 'virtual:content'`
export function contentPlugin() {
  const id = '\0virtual:content'
  return {
    name: 'lantern-content',
    resolveId: (source) => (source === 'virtual:content' ? id : undefined),
    load(source) {
      if (source !== id) return undefined
      for (const file of readdirSync(contentDir)) this.addWatchFile(join(contentDir, file))
      return `export default ${JSON.stringify(loadContent().content)}`
    },
  }
}
