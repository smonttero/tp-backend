import { useCallback, useEffect, useRef, useState } from 'react'
import { cambiarEstado, obtenerPedidos } from '../api.js'
import { cantidadTexto, precio } from '../formato.js'

const ESTADOS = { pendiente: 'Pendientes', listo: 'Listos', entregado: 'Entregados', cancelado: 'Cancelados' }

// Botones que se ofrecen según el estado actual; el primero es el paso habitual
const ACCIONES = {
  pendiente: [['listo', 'Marcar listo'], ['cancelado', 'Cancelar']],
  listo: [['entregado', 'Marcar entregado'], ['pendiente', 'Volver a pendiente'], ['cancelado', 'Cancelar']],
  entregado: [['listo', 'Volver a listo']],
  cancelado: [['pendiente', 'Reactivar']],
}

const INTERVALO = 30000

const fecha = new Intl.DateTimeFormat('es-AR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })

export default function Pedidos({ token, onSesionVencida }) {
  const [pedidos, setPedidos] = useState(null)
  const [filtro, setFiltro] = useState('pendiente')
  const [error, setError] = useState('')
  const [guardando, setGuardando] = useState('')
  // Cambia con cada modificación, para descartar listados pedidos antes de ella
  const version = useRef(0)

  const fallo = useCallback(
    (err) => {
      if (err.status === 401 || err.status === 403) onSesionVencida()
      else setError(err.message)
    },
    [onSesionVencida]
  )

  const cargar = useCallback(async () => {
    const pedida = version.current
    try {
      const datos = await obtenerPedidos(token)
      if (pedida !== version.current) return
      setPedidos(datos)
      setError('')
    } catch (err) {
      fallo(err)
    }
  }, [token, fallo])

  useEffect(() => {
    if (!token) return
    cargar()
    const reloj = setInterval(cargar, INTERVALO)
    return () => clearInterval(reloj)
  }, [token, cargar])

  const cambiar = async (id, estado) => {
    setGuardando(id)
    setError('')
    try {
      const actualizado = await cambiarEstado(token, id, estado)
      version.current += 1
      setPedidos((lista) => lista.map((p) => (p._id === id ? actualizado : p)))
    } catch (err) {
      fallo(err)
    } finally {
      setGuardando('')
    }
  }

  const delEstado = (estado) => (pedidos ?? []).filter((p) => p.status === estado)
  // Lo pendiente y lo listo se atiende por orden de llegada; el resto, lo más nuevo primero
  const visibles = ['pendiente', 'listo'].includes(filtro) ? delEstado(filtro).reverse() : delEstado(filtro)

  return (
    <>
      <div className="herramientas">
        <button type="button" className="boton secundario" onClick={cargar}>Actualizar</button>
      </div>

      <nav className="filtros" aria-label="Estado">
        {Object.entries(ESTADOS).map(([estado, nombre]) => (
          <button type="button" key={estado} className={filtro === estado ? 'activo' : ''} aria-pressed={filtro === estado} onClick={() => setFiltro(estado)}>
            {nombre} ({delEstado(estado).length})
          </button>
        ))}
      </nav>

      {error && <p className="error" role="alert">{error}</p>}
      {pedidos === null && !error && <p className="vacio">Cargando pedidos…</p>}
      {pedidos !== null && visibles.length === 0 && <p className="vacio">No hay pedidos en este estado.</p>}

      <div className="grilla">
        {visibles.map((pedido) => (
          <article className="pedido" key={pedido._id}>
            <h3>{pedido.customerName}</h3>
            <small>
              {fecha.format(new Date(pedido.createdAt))} · código {pedido._id.slice(-6)}
            </small>
            <p>
              <a href={`tel:${pedido.phone.replace(/[^\d+]/g, '')}`}>{pedido.phone}</a>
            </p>
            <ul>
              {pedido.items.map((item, i) => (
                <li key={i}>
                  {cantidadTexto(item.quantity, item.unit)} {item.name}
                </li>
              ))}
            </ul>
            {pedido.notes && <p className="nota">{pedido.notes}</p>}
            <p className="total">
              <span>Total</span>
              <b>{precio(pedido.total)}</b>
            </p>
            <div className="acciones">
              {ACCIONES[pedido.status].map(([estado, texto], i) => (
                <button type="button" key={estado} className={i === 0 ? 'boton' : 'boton secundario'} disabled={guardando === pedido._id} onClick={() => cambiar(pedido._id, estado)}>
                  {texto}
                </button>
              ))}
            </div>
          </article>
        ))}
      </div>
    </>
  )
}
