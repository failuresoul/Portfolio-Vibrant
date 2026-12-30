// Runs after `vite build`. Writes one HTML file per page with its real text, title and description, so search engines
// and link previews do not need JavaScript. Also writes 404.html, robots.txt, sitemap.xml and redirects for old addresses.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const root = resolve(import.meta.dirname, '..')
const dist = join(root, 'dist')
const server = join(root, 'node_modules', '.prerender')
const { LOST, PATHS, pageMeta, realm, render } = await import(pathToFileURL(join(server, 'prerender.js')))

// Netlify sets URL to the address of the site. Previews and search engines need full addresses.
const site = process.env.URL?.replace(/\/$/, '') ?? null
if (!site) console.log('TODO URL is not set (Netlify sets it): canonical links, sitemap.xml and the preview image address are left out of this build')

const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')
const template = readFileSync(join(dist, 'index.html'), 'utf8')
const person = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: realm.name,
  description: realm.intro,
  affiliation: { '@type': 'CollegeOrUniversity', name: realm.education[0].school },
  ...(site && { url: site }),
  sameAs: realm.links.filter(({ href }) => href.startsWith('https:')).map(({ href }) => href),
}

function head({ path, title, description }) {
  const tags = [
    `<title>${escape(title)}</title>`,
    `<meta name="description" content="${escape(description)}" />`,
    `<meta property="og:title" content="${escape(title)}" />`,
    `<meta property="og:description" content="${escape(description)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${escape(realm.title)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
  ]
  if (!path) tags.push('<meta name="robots" content="noindex" />')
  if (path && site) {
    tags.push(
      `<link rel="canonical" href="${site}${path}" />`,
      `<meta property="og:url" content="${site}${path}" />`,
      `<meta property="og:image" content="${site}/og.png" />`,
      '<meta property="og:image:width" content="1200" />',
      '<meta property="og:image:height" content="630" />',
      `<meta property="og:image:alt" content="${escape(`${realm.name}, ${realm.title}`)}" />`,
    )
  }
  if (path === '/' || path === '/council') tags.push(`<script type="application/ld+json">${JSON.stringify(person).replaceAll('<', '\\u003c')}</script>`)
  return tags.join('\n    ')
}

// These two start differently in every browser (3D, motion), so the app draws them from scratch
const CINEMATIC = ['/', '/credits']

function write(file, meta, path) {
  const html = template
    .replace(/\s*<meta name="description"[^>]*>/, '')
    .replace(/<title>.*<\/title>/, () => head(meta))
    .replace('<div id="root"></div>', () => `<div id="root"${CINEMATIC.includes(path) || !meta.path ? '' : ' data-hydrate'}>${render(path)}</div>`)
  mkdirSync(dirname(join(dist, file)), { recursive: true })
  writeFileSync(join(dist, file), html)
}

for (const path of PATHS) write(path === '/' ? 'index.html' : `${path.slice(1)}.html`, pageMeta(path), path)
write('404.html', LOST, '/404')

// Projects used to live at /works/<slug>
writeFileSync(join(dist, '_redirects'), realm.projects.map(({ slug, link }) => `/works/${slug} ${link} 301`).join('\n') + '\n')
writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n${site ? `Sitemap: ${site}/sitemap.xml\n` : ''}`)
if (site) {
  const urls = PATHS.map((path) => `  <url><loc>${site}${path}</loc></url>`).join('\n')
  writeFileSync(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`)
}
rmSync(server, { recursive: true })
console.log(`Prerendered ${PATHS.length} pages`)
