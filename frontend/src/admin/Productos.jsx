import { useCallback, useEffect, useState } from 'react'
import FormularioProducto from './FormularioProducto.jsx'
import FormularioCategoria from './FormularioCategoria.jsx'
import { obtenerCategorias, obtenerProductos } from '../api.js'
import { precio, UNIDADES } from '../formato.js'

export default function Productos({ token, onSesionVencida }) {
  const [productos, setProductos] = useState(null)
  const [categorias, setCategorias] = useState([])
  // null: se ve la lista; 'nuevo' o un producto: se ve el formulario
  const [editando, setEditando] = useState(null)
  const [error, setError] = useState('')

  const fallo = useCallback(
    (err) => {
      if (err.status === 401 || err.status === 403) onSesionVencida()
      else setError(err.message)
    },
    [onSesionVencida]
  )

  const cargar = useCallback(async () => {
    try {
      const [listaProductos, listaCategorias] = await Promise.all([obtenerProductos(), obtenerCategorias()])
      setProductos(listaProductos)
      setCategorias(listaCategorias)
      setError('')
    } catch (err) {
      fallo(err)
    }
  }, [fallo])

  useEffect(() => {
    cargar()
  }, [cargar])

  const cerrar = () => setEditando(null)

  if (editando) {
    return (
      <FormularioProducto
        token={token}
        producto={editando === 'nuevo' ? null : editando}
        categorias={categorias}
        onCancelar={cerrar}
        onSesionVencida={onSesionVencida}
        onGuardado={() => {
          cerrar()
          cargar()
        }}
      />
    )
  }

  return (
    <>
      <div className="herramientas">
        <button type="button" className="boton" onClick={() => setEditando('nuevo')} disabled={categorias.length === 0}>
          Nuevo producto
        </button>
        <FormularioCategoria token={token} onCreada={cargar} onError={fallo} />
      </div>

      {error && <p className="error" role="alert">{error}</p>}
      {productos === null && !error && <p className="vacio">Cargando productos…</p>}
      {productos?.length === 0 && <p className="vacio">Todavía no hay productos.{categorias.length === 0 && ' Creá primero una categoría.'}</p>}

      <div className="grilla">
        {productos?.map((p) => (
          <article className="pedido" key={p._id}>
            <h3>{p.name}</h3>
            <small>{p.category?.name ?? 'Sin categoría'} · stock {p.stock.toLocaleString('es-AR')}</small>
            <p className="total">
              <span>{precio(p.price)} / {UNIDADES[p.unit]}</span>
            </p>
            {!p.isAvailable && <p className="nota">Oculto en el catálogo</p>}
            {p.isAvailable && p.stock === 0 && <p className="nota">Agotado: se ve, pero no se puede pedir</p>}
            <div className="acciones">
              <button type="button" className="boton" onClick={() => setEditando(p)} aria-label={`Editar ${p.name}`}>
                Editar
              </button>
            </div>
          </article>
        ))}
      </div>
    </>
  )
}
