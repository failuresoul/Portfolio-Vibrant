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

// READMEs of the projects' repos, from the professional site's copy of the public GitHub data. Lines with a password
// (such as the factory login of a robot) and the logins of demo accounts stay out.
const { repos } = read('github.snapshot.json')
const PASSWORD = /\b(password|passwd)\b[^\w\n]{0,6}:\s*`?\S+|\bssh\s+\S+@\S+/i
const readmeOf = (repo) => repos.find(({ name }) => name.toLowerCase() === repo?.toLowerCase())?.readme
files['readmes.json'] = Object.fromEntries(
  files['projects.json']
    .filter(({ repo }) => readmeOf(repo))
    .map(({ repo }) => [repo, readmeOf(repo).split('\n').filter((line) => !PASSWORD.test(line)).join('\n')]),
)

// This site shows email only, so the phone number never enters the repository.
const resume = files['resume.json']
delete resume.phone
resume.home.contact.details = resume.home.contact.details.filter(({ href }) => !/^tel:|wa\.me/.test(href ?? ''))

for (const [name, data] of Object.entries(files)) {
  writeFileSync(join(root, 'content', name), JSON.stringify(data, null, 2) + '\n')
  console.log(`content/${name}`)
}
