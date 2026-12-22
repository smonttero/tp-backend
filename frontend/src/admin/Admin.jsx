import { useCallback, useState } from 'react'
import Login from './Login.jsx'
import Pedidos from './Pedidos.jsx'
import Productos from './Productos.jsx'

// sessionStorage: la sesión se borra al cerrar la pestaña
const CLAVE = 'token-admin'

export default function Admin() {
  const [token, setToken] = useState(() => sessionStorage.getItem(CLAVE))
  // Al vencer la sesión el panel queda montado pero oculto, para no perder lo que se estaba cargando
  const [vencio, setVencio] = useState(false)
  const [seccion, setSeccion] = useState('pedidos')

  const cerrar = useCallback((porVencimiento) => {
    sessionStorage.removeItem(CLAVE)
    setToken(null)
    setVencio(porVencimiento)
  }, [])

  const vencida = useCallback(() => cerrar(true), [cerrar])

  const entrar = (nuevo) => {
    sessionStorage.setItem(CLAVE, nuevo)
    setToken(nuevo)
    setVencio(false)
  }

  return (
    <>
      {!token && <Login aviso={vencio ? 'Tu sesión venció. Volvé a entrar.' : ''} onEntrar={entrar} />}
      {(token || vencio) && (
        <main hidden={!token}>
          <div className="barra-admin">
            <h1>Administración</h1>
            <button type="button" className="boton secundario" onClick={() => cerrar(false)}>Salir</button>
          </div>
          <nav className="filtros" aria-label="Secciones">
            {[['pedidos', 'Pedidos'], ['productos', 'Productos']].map(([id, nombre]) => (
              <button type="button" key={id} className={seccion === id ? 'activo' : ''} aria-pressed={seccion === id} onClick={() => setSeccion(id)}>
                {nombre}
              </button>
            ))}
          </nav>
          {seccion === 'pedidos' ? (
            <Pedidos token={token} onSesionVencida={vencida} />
          ) : (
            <Productos token={token} onSesionVencida={vencida} />
          )}
        </main>
      )}
    </>
  )
}
