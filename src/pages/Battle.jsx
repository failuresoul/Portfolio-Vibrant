import { Link, useParams } from 'react-router-dom'
import { battleMeta } from '../lib/battleMeta.js'
import realm, { getBattle, getKingdom } from '../lib/content.js'
import NotFound from './NotFound.jsx'
import page from './page.module.css'

const linkLabels = { pdf: 'Paper (PDF)', arxiv: 'arXiv', code: 'Source code', slides: 'Slides' }

export default function Battle() {
  const battle = getBattle(useParams().id)
  if (!battle) return <NotFound />
  const kingdom = getKingdom(battle.kingdom)
  const links = Object.entries(linkLabels).filter(([key]) => battle.links[key])

  return (
    <article className={page.section}>
      <title>{`${battle.title} | ${realm.name}`}</title>
      <Link className={page.back} to={`/kingdom/${kingdom.id}`}>
        Back to {kingdom.name}
      </Link>
      <h1>{battle.title}</h1>
      <p className={page.lore}>{battleMeta(battle)}</p>
      {battle.summary && (
        <section className={page.text}>
          <h2>Battle report</h2>
          <p>{battle.summary}</p>
        </section>
      )}
      {battle.authors.length > 0 && (
        <section className={page.text}>
          <h2>Authors</h2>
          <p>{battle.authors.join(', ')}</p>
        </section>
      )}
      {links.map(([key, label]) => (
        <p key={key} className={page.more}>
          <a href={battle.links[key]}>{label}</a>
        </p>
      ))}
    </article>
  )
}
