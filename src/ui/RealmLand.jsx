import { COAST, COAST_ECHO, HILLS, MAP, RIVER, ROADS } from '../lib/mapShapes.js'

export default function RealmLand({ className, preserveAspectRatio = 'none' }) {
  return (
    <svg className={className} viewBox={`0 0 ${MAP.width} ${MAP.height}`} preserveAspectRatio={preserveAspectRatio} aria-hidden="true">
      <g fill="none" stroke="#2A2118" strokeLinecap="round" strokeLinejoin="round">
        <path d={COAST} strokeWidth="3" opacity=".7" />
        <path d={COAST_ECHO} opacity=".35" />
        <path d={RIVER} stroke="#4d6675" strokeWidth="11" strokeLinecap="butt" opacity=".55" />
        <path d={ROADS} opacity=".45" strokeDasharray="3 10" strokeWidth="3" />
        <path d={HILLS.join('')} opacity=".4" strokeWidth="2" />
      </g>
    </svg>
  )
}
