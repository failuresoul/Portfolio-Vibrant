import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './styles/tokens.css'
import './styles/fonts.css'
import './styles/base.css'
import App from './App.jsx'
import { initSound, playMusic } from './audio/sound.js'
import { detectQuality } from './lib/capability.js'
import { useGame } from './store/useGame.js'

useGame.getState().setDetectedQuality(detectQuality())

// The switch in the settings also stops the CSS animations, see base.css
const markMotion = ({ reducedMotion }) => Object.assign(document.documentElement.dataset, { motion: reducedMotion ? 'reduced' : 'full' })
markMotion(useGame.getState())
useGame.subscribe(markMotion)

// Nothing is downloaded or played until the visitor turns the sound on
initSound()
playMusic('realm')

const root = document.getElementById('root')
const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
)
// Most pages arrive as finished HTML and only come to life here, see scripts/prerender.mjs
if ('hydrate' in root.dataset) hydrateRoot(root, app)
else createRoot(root).render(app)
