import { useState } from 'react'
import Cantidad from './Cantidad.jsx'
import { precio, UNIDADES } from '../formato.js'

export default function Producto({ producto, cantidad, onCambiar }) {
  const [fotoRota, setFotoRota] = useState(false)

  return (
    <article className="producto">
      {producto.imageUrl && !fotoRota ? (
        <img src={producto.imageUrl} alt={producto.name} loading="lazy" onError={() => setFotoRota(true)} />
      ) : (
        <div className="sin-foto" aria-hidden="true">🥖</div>
      )}
      <div className="detalle">
        <h3>{producto.name}</h3>
        <p>{producto.description}</p>
        {producto.isGlutenFree && <span className="etiqueta">Sin TACC</span>}
        <div className="pie">
          <strong>
            {precio(producto.price)} <small>/ {UNIDADES[producto.unit]}</small>
          </strong>
          {producto.stock === 0 ? (
            <span className="agotado">Agotado</span>
          ) : cantidad ? (
            <Cantidad producto={producto} cantidad={cantidad} onCambiar={onCambiar} />
          ) : (
            <button type="button" className="boton" onClick={() => onCambiar(producto, 1)}>
              Agregar
            </button>
          )}
        </div>
        {cantidad >= producto.stock && <small>Es todo lo que queda</small>}
      </div>
    </article>
  )
}
