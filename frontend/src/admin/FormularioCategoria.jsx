import { useState } from 'react'
import { crearCategoria } from '../api.js'

export default function FormularioCategoria({ token, onCreada, onError }) {
  const [datos, setDatos] = useState({ name: '', description: '' })
  const [enviando, setEnviando] = useState(false)

  const escribir = (e) => setDatos({ ...datos, [e.target.name]: e.target.value })

  const enviar = async (e) => {
    e.preventDefault()
    setEnviando(true)
    try {
      onCreada(await crearCategoria(token, datos))
      setDatos({ name: '', description: '' })
    } catch (err) {
      onError(err)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <details className="nueva-categoria">
      <summary>Nueva categoría</summary>
      <form onSubmit={enviar}>
        <label>
          Nombre
          <input name="name" value={datos.name} onChange={escribir} required minLength={3} maxLength={40} />
        </label>
        <label>
          Descripción
          <input name="description" value={datos.description} onChange={escribir} required minLength={3} maxLength={200} />
        </label>
        <button type="submit" className="boton" disabled={enviando}>Crear categoría</button>
      </form>
    </details>
  )
}
