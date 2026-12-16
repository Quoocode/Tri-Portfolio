import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Banana cursor: peeled exactly while the button is down, no delay
const peeledImage = new Image()
peeledImage.src = '/banana-open.svg' // load it early so the first click is instant

const setPeeled = (on) => document.documentElement.classList.toggle('peeled', on)
window.addEventListener('pointerdown', () => setPeeled(true), true)
window.addEventListener('pointerup', () => setPeeled(false), true)
window.addEventListener('pointercancel', () => setPeeled(false), true)
window.addEventListener('blur', () => setPeeled(false))
