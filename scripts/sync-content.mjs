// Copies the content JSON from the professional site into content/.
// Usage: npm run content:sync [-- "path/to/professional-site"]
import { readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const source = join(resolve(process.argv[2] ?? join(root, '..', 'Portfolio')), 'src', 'data')
const read = (file) => JSON.parse(readFileSync(join(source, file), 'utf8'))

const files = {
  'resume.json': read('resume.json'),
  'projects.json': read('projects.config.json'),
  'publications.json': read('publications.json'),
  'experience.json': read('experience.json'),
  'achievements.json': read('achievements.json'),
  'now.json': read('now.json'),
}

// This site shows email only, so the phone number never enters the repository.
const resume = files['resume.json']
delete resume.phone
resume.home.contact.details = resume.home.contact.details.filter(({ href }) => !/^tel:|wa\.me/.test(href ?? ''))

for (const [name, data] of Object.entries(files)) {
  writeFileSync(join(root, 'content', name), JSON.stringify(data, null, 2) + '\n')
  console.log(`content/${name}`)
}
