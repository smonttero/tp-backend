import { useState } from 'react'
import { guardarProducto } from '../api.js'
import { UNIDADES } from '../formato.js'

const VACIO = {
  name: '',
  description: '',
  price: '',
  stock: '',
  unit: 'unidad',
  category: '',
  imageUrl: '',
  isGlutenFree: false,
  isAvailable: true,
}

const aFormulario = (producto) =>
  producto
    ? {
        ...VACIO,
        ...Object.fromEntries(Object.keys(VACIO).map((k) => [k, producto[k] ?? VACIO[k]])),
        category: producto.category?._id ?? '',
      }
    : VACIO

export default function FormularioProducto({ token, producto, categorias, onGuardado, onCancelar, onSesionVencida }) {
  const [inicial] = useState(() => aFormulario(producto))
  const [datos, setDatos] = useState(inicial)
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')

  const escribir = (e) => {
    const { name, type, value, checked } = e.target
    setDatos({ ...datos, [name]: type === 'checkbox' ? checked : value })
  }

  const enviar = async (e) => {
    e.preventDefault()
    setEnviando(true)
    setError('')
    try {
      const completo = { ...datos, price: Number(datos.price), stock: Number(datos.stock) }
      // Al editar se manda solo lo que cambió: si entró un pedido mientras tanto,
      // guardar otro dato no debe pisar el stock que ese pedido descontó
      const cambios = producto
        ? Object.fromEntries(Object.entries(completo).filter(([campo, valor]) => valor !== inicial[campo]))
        : completo
      if (Object.keys(cambios).length > 0) await guardarProducto(token, producto?._id, cambios)
      onGuardado()
    } catch (err) {
      const sinSesion = err.status === 401 || err.status === 403
      setError(sinSesion ? 'Tu sesión había vencido. Volvé a guardar.' : err.message)
      setEnviando(false)
      if (sinSesion) onSesionVencida()
    }
  }

  return (
    <form className="pedido formulario-producto" onSubmit={enviar}>
      <h2>{producto ? 'Editar producto' : 'Nuevo producto'}</h2>
      <label>
        Nombre
        <input name="name" value={datos.name} onChange={escribir} required minLength={3} maxLength={60} autoFocus />
      </label>
      <label>
        Descripción
        <textarea name="description" value={datos.description} onChange={escribir} required minLength={3} maxLength={200} rows={2} />
      </label>
      <div className="fila">
        <label>
          Precio
          <input name="price" type="number" min="0" step="0.01" value={datos.price} onChange={escribir} required />
        </label>
        <label>
          Unidad
          <select name="unit" value={datos.unit} onChange={escribir}>
            {Object.entries(UNIDADES).map(([valor, texto]) => (
              <option key={valor} value={valor}>{texto}</option>
            ))}
          </select>
        </label>
        <label>
          Stock (0 = agotado)
          <input name="stock" type="number" min="0" step={datos.unit === 'kg' ? '0.001' : '1'} value={datos.stock} onChange={escribir} required />
        </label>
      </div>
      <label>
        Categoría
        <select name="category" value={datos.category} onChange={escribir} required>
          <option value="">Elegí una</option>
          {categorias.map((c) => (
            <option key={c._id} value={c._id}>{c.name}</option>
          ))}
        </select>
      </label>
      <label>
        URL de la foto (opcional)
        <input name="imageUrl" type="url" value={datos.imageUrl} onChange={escribir} maxLength={500} placeholder="https://…" />
      </label>
      {datos.imageUrl && <img key={datos.imageUrl} src={datos.imageUrl} alt="Vista previa de la foto" />}
      <label>
        <input name="isGlutenFree" type="checkbox" checked={datos.isGlutenFree} onChange={escribir} /> Sin TACC
      </label>
      <label>
        <input name="isAvailable" type="checkbox" checked={datos.isAvailable} onChange={escribir} /> Visible en el catálogo
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="acciones">
        <button type="submit" className="boton" disabled={enviando}>
          {enviando ? 'Guardando…' : 'Guardar'}
        </button>
        <button type="button" className="boton secundario" onClick={onCancelar}>Cancelar</button>
      </div>
    </form>
  )
}
