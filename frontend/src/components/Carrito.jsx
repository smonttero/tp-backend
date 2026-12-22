import { useState } from 'react'
import Cantidad from './Cantidad.jsx'
import { crearPedido } from '../api.js'
import { precio } from '../formato.js'

export default function Carrito({ carrito, onEnviado, onRechazado }) {
  const [datos, setDatos] = useState({ customerName: '', phone: '', notes: '' })
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')

  const escribir = (e) => setDatos({ ...datos, [e.target.name]: e.target.value })

  const enviar = async (e) => {
    e.preventDefault()
    setEnviando(true)
    setError('')
    try {
      const pedido = await crearPedido({
        ...datos,
        items: carrito.items.map((i) => ({ product: i.producto._id, quantity: i.cantidad })),
      })
      carrito.vaciar()
      onEnviado(pedido)
    } catch (err) {
      setError(err.message)
      // pudo cambiar el stock o el precio
      onRechazado()
    } finally {
      setEnviando(false)
    }
  }

  return (
    <aside className="carrito" id="pedido">
      <h2>Tu pedido</h2>
      {error && <p className="error" role="alert">{error}</p>}
      {carrito.items.length === 0 ? (
        <p className="vacio">Todavía no agregaste productos.</p>
      ) : (
        <>
          <ul>
            {carrito.items.map(({ producto, cantidad }) => (
              <li key={producto._id}>
                <span>{producto.name}</span>
                <Cantidad producto={producto} cantidad={cantidad} onCambiar={carrito.cambiar} />
                <b>{precio(producto.price * cantidad)}</b>
              </li>
            ))}
          </ul>
          <p className="total">
            <span>Total</span>
            <b>{precio(carrito.total)}</b>
          </p>
          <form onSubmit={enviar}>
            <label>
              Nombre
              <input name="customerName" value={datos.customerName} onChange={escribir} required minLength={3} maxLength={60} autoComplete="name" />
            </label>
            <label>
              Teléfono
              <input name="phone" type="tel" value={datos.phone} onChange={escribir} required minLength={6} maxLength={20} autoComplete="tel" />
            </label>
            <label>
              Nota (opcional)
              <textarea name="notes" value={datos.notes} onChange={escribir} maxLength={200} rows={2} placeholder="Ej: paso a las 18" />
            </label>
            <button type="submit" className="boton grande" disabled={enviando}>
              {enviando ? 'Enviando…' : 'Enviar pedido'}
            </button>
            <small>Retirás y pagás en el local.</small>
          </form>
        </>
      )}
    </aside>
  )
}
