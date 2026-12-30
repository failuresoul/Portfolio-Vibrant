// Reads the tables of ASSETS.md, so the credits page always lists the same sources and licenses as that file
export function parseAssets(markdown) {
  const groups = []
  for (const line of markdown.split('\n')) {
    const heading = /^## (.+)/.exec(line)
    if (heading) groups.push({ title: heading[1].trim(), items: [] })
    const cells = line.startsWith('|') ? line.split('|').slice(1, -1).map((cell) => cell.replaceAll('`', '').trim()) : []
    if (cells.length < 3 || cells[0] === 'Asset' || /^-+$/.test(cells[0])) continue
    const [asset, source, license] = cells
    groups.at(-1).items.push({ asset, license, url: /https:\/\/[^\s,]+/.exec(source)?.[0] ?? null, by: / by ([^,]+)$/.exec(source)?.[1] ?? null })
  }
  return groups.filter(({ items }) => items.length > 0)
}
