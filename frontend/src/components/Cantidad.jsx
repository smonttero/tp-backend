import { cantidadTexto } from '../formato.js'

export default function Cantidad({ producto, cantidad, onCambiar }) {
  return (
    <div className="cantidad">
      <button type="button" onClick={() => onCambiar(producto, -1)} aria-label={`Quitar ${producto.name}`}>
        −
      </button>
      <span aria-live="polite">{cantidadTexto(cantidad, producto.unit).replace(' ×', '')}</span>
      <button type="button" onClick={() => onCambiar(producto, 1)} disabled={cantidad >= producto.stock} aria-label={`Sumar ${producto.name}`}>
        +
      </button>
    </div>
  )
}
