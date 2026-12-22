import { WHATSAPP } from '../config.js'
import { cantidadTexto, enlaceWhatsApp, precio } from '../formato.js'

export default function Confirmacion({ pedido, onVolver }) {
  return (
    <section className="confirmacion">
      <h2>¡Recibimos tu pedido!</h2>
      <p>
        {pedido.customerName}, tu código es <b>{pedido._id.slice(-6)}</b>.
      </p>
      <ul>
        {pedido.items.map((item, i) => (
          <li key={i}>
            {cantidadTexto(item.quantity, item.unit)} {item.name}
          </li>
        ))}
      </ul>
      <p>
        Total a pagar en el local: <b>{precio(pedido.total)}</b>
      </p>
      {WHATSAPP && (
        <a className="boton grande whatsapp" href={enlaceWhatsApp(WHATSAPP, pedido)} target="_blank" rel="noreferrer">
          Avisar por WhatsApp
        </a>
      )}
      <button type="button" className="boton secundario" onClick={onVolver}>
        Volver al catálogo
      </button>
    </section>
  )
}
