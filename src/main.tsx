import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import { dayPart } from './lib/dates'

// Pasang tema (pagi/siang → siang, sore, malam) sebelum tampilan pertama muncul, supaya warnanya langsung benar.
const part = dayPart()
document.body.dataset.sky = part === 'pagi' ? 'siang' : part

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
