import { StrictMode, useSyncExternalStore } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import Admin from './admin/Admin.jsx'
import './styles.css'

const suscribir = (avisar) => {
  window.addEventListener('hashchange', avisar)
  return () => window.removeEventListener('hashchange', avisar)
}

// El panel está en /#admin; cualquier otra dirección muestra el catálogo
function Raiz() {
  const hash = useSyncExternalStore(suscribir, () => window.location.hash)
  return hash === '#admin' ? <Admin /> : <App />
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Raiz />
  </StrictMode>
)
