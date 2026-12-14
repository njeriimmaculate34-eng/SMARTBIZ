import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

const rootElement = document.getElementById('root')

if (!rootElement) {
  throw new Error('SMARTBIZ could not find the root element in index.html.')
}

console.info('SMARTBIZ React entry loaded.')

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
