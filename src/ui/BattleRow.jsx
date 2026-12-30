import { Link } from 'react-router-dom'
import { battleMeta } from '../lib/battleMeta.js'

export default function BattleRow({ battle }) {
  return (
    <li>
      <strong>
        <Link to={`/battle/${battle.id}`}>{battle.title}</Link>
      </strong>
      <span>{battleMeta(battle)}</span>
    </li>
  )
}
