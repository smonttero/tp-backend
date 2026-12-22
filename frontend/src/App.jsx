import { useEffect, useState } from 'react'
import Producto from './components/Producto.jsx'
import Carrito from './components/Carrito.jsx'
import Confirmacion from './components/Confirmacion.jsx'
import { obtenerProductos } from './api.js'
import { useCarrito } from './useCarrito.js'
import { NOMBRE_COMERCIO } from './config.js'
import { precio } from './formato.js'

export default function App() {
  const [productos, setProductos] = useState([])
  const [estado, setEstado] = useState('cargando')
  const [error, setError] = useState('')
  const [categoria, setCategoria] = useState('')
  const [sinTacc, setSinTacc] = useState(false)
  const [pedido, setPedido] = useState(null)
  const carrito = useCarrito(productos)

  // En segundo plano actualiza stock y precios sin ocultar el catálogo
  const cargar = async (enSegundoPlano = false) => {
    if (!enSegundoPlano) setEstado('cargando')
    try {
      const datos = await obtenerProductos()
      setProductos(datos.filter((p) => p.isAvailable))
      setEstado('listo')
    } catch (err) {
      if (enSegundoPlano) return
      setError(err.message)
      setEstado('error')
    }
  }

  useEffect(() => {
    cargar()
  }, [])

  const enviado = (nuevo) => {
    setPedido(nuevo)
    cargar(true)
  }

  const categorias = [
    ...new Map(productos.filter((p) => p.category).map((p) => [p.category._id, p.category.name])),
  ].sort((a, b) => a[1].localeCompare(b[1]))

  const visibles = productos.filter(
    (p) => (!categoria || p.category?._id === categoria) && (!sinTacc || p.isGlutenFree)
  )

  return (
    <>
      <header>
        <h1>{NOMBRE_COMERCIO}</h1>
        <p>Hacé tu pedido y pasá a retirarlo.</p>
      </header>

      {pedido ? (
        <main>
          <Confirmacion pedido={pedido} onVolver={() => setPedido(null)} />
        </main>
      ) : (
        <main className="tienda">
          <section>
            {estado === 'cargando' && <p className="vacio">Cargando productos…</p>}
            {estado === 'error' && (
              <div className="vacio" role="alert">
                <p>{error}</p>
                <button type="button" className="boton" onClick={() => cargar()}>Reintentar</button>
              </div>
            )}
            {estado === 'listo' && (
              <>
                <nav className="filtros" aria-label="Filtros">
                  {[['', 'Todo'], ...categorias].map(([id, nombre]) => (
                    <button type="button" key={id} className={categoria === id ? 'activo' : ''} aria-pressed={categoria === id} onClick={() => setCategoria(id)}>
                      {nombre}
                    </button>
                  ))}
                  <label>
                    <input type="checkbox" checked={sinTacc} onChange={(e) => setSinTacc(e.target.checked)} /> Solo sin TACC
                  </label>
                </nav>
                {visibles.length === 0 && <p className="vacio">No hay productos para mostrar.</p>}
                <div className="grilla">
                  {visibles.map((p) => (
                    <Producto key={p._id} producto={p} cantidad={carrito.cantidadDe(p._id)} onCambiar={carrito.cambiar} />
                  ))}
                </div>
              </>
            )}
          </section>
          <Carrito carrito={carrito} onEnviado={enviado} onRechazado={() => cargar(true)} />
          {carrito.items.length > 0 && (
            <a className="barra-pedido boton grande" href="#pedido">
              Ver pedido · {precio(carrito.total)}
            </a>
          )}
        </main>
      )}
    </>
  )
}
