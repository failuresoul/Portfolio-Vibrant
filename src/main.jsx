import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './styles/tokens.css'
import './styles/fonts.css'
import './styles/base.css'
import App from './App.jsx'
import { initSound, playMusic } from './audio/sound.js'
import { detectQuality } from './lib/capability.js'
import { useGame } from './store/useGame.js'

useGame.getState().setDetectedQuality(detectQuality())

// Nothing is downloaded or played until the visitor turns the sound on
initSound()
playMusic('realm')

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
