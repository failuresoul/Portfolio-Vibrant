import assert from 'node:assert/strict'
import { test } from 'node:test'
import { loadContent } from '../scripts/content.mjs'

const { content, todos } = loadContent()
const { realm, projects, publications } = content

test('TODO values and the phone number never reach the site', () => {
  assert.ok(todos.length > 0)
  assert.doesNotMatch(JSON.stringify(content), /TODO|tel:|wa\.me|\+880/)
})

test('every realm reference exists', () => {
  const slugs = new Set(projects.map(({ slug }) => slug))
  const ids = new Set(publications.map(({ id }) => id))
  for (const slug of [...realm.flagships, ...Object.keys(realm.demos)]) assert.ok(slugs.has(slug), slug)
  for (const kingdom of realm.kingdoms) {
    for (const slug of kingdom.projects) assert.ok(slugs.has(slug), slug)
    for (const id of kingdom.publications) assert.ok(ids.has(id), id)
  }
})

test('every skill group is listed', () => {
  assert.deepEqual([...realm.skillOrder].sort(), content.resume.home.skills.map(({ label }) => label).sort())
})

test('every project with a description belongs to one kingdom', () => {
  for (const { slug } of projects.filter(({ oneLiner }) => oneLiner)) {
    assert.equal(realm.kingdoms.filter((kingdom) => kingdom.projects.includes(slug)).length, 1, slug)
  }
})
