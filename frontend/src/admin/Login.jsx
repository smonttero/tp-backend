import { useState } from 'react'
import { iniciarSesion } from '../api.js'
import { NOMBRE_COMERCIO } from '../config.js'

export default function Login({ aviso, onEntrar }) {
  const [datos, setDatos] = useState({ email: '', password: '' })
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')

  const escribir = (e) => setDatos({ ...datos, [e.target.name]: e.target.value })

  const enviar = async (e) => {
    e.preventDefault()
    setEnviando(true)
    setError('')
    try {
      const { token, usuario } = await iniciarSesion(datos)
      if (usuario.role !== 'admin') {
        throw new Error('Esta cuenta no tiene permisos de administrador')
      }
      onEntrar(token)
    } catch (err) {
      setError(err.message)
      setEnviando(false)
    }
  }

  return (
    <main>
      <section className="confirmacion">
        <h2>{NOMBRE_COMERCIO} · Administración</h2>
        {aviso && <p role="status">{aviso}</p>}
        <form onSubmit={enviar}>
          <label>
            Email
            <input name="email" type="email" value={datos.email} onChange={escribir} required autoComplete="username" />
          </label>
          <label>
            Contraseña
            <input name="password" type="password" value={datos.password} onChange={escribir} required autoComplete="current-password" />
          </label>
          {error && <p className="error" role="alert">{error}</p>}
          <button type="submit" className="boton grande" disabled={enviando}>
            {enviando ? 'Entrando…' : 'Entrar'}
          </button>
        </form>
      </section>
    </main>
  )
}
