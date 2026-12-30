import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import App from './App.jsx'
import realm from './lib/content.js'

export { LOST, pageMeta, PATHS } from './lib/meta.js'
export { realm }

// Only used by scripts/prerender.mjs: the page as text, without scripts and without 3D
export const render = (path) =>
  renderToString(
    <StaticRouter location={path}>
      <App />
    </StaticRouter>,
  )
