import { API_URL } from './config.js'

const pedir = async (ruta, opciones) => {
  let respuesta
  try {
    respuesta = await fetch(API_URL + ruta, opciones)
  } catch {
    throw new Error('No pudimos conectar con el comercio. Revisá tu conexión e intentá de nuevo.')
  }

  const datos = await respuesta.json().catch(() => null)

  if (!respuesta.ok || datos === null) {
    const error = new Error(datos?.error || 'Algo salió mal. Intentá de nuevo.')
    error.status = respuesta.status
    throw error
  }

  return datos
}

export const obtenerProductos = () => pedir('/products')

export const crearPedido = (pedido) =>
  pedir('/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(pedido),
  })

export const iniciarSesion = (credenciales) =>
  pedir('/users/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credenciales),
  })

export const obtenerPedidos = (token) =>
  pedir('/orders', { headers: { Authorization: `Bearer ${token}` } })

export const cambiarEstado = (token, id, status) =>
  pedir(`/orders/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ status }),
  })

const conSesion = (token, method, body) => ({
  method,
  headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
  body: JSON.stringify(body),
})

export const obtenerCategorias = () => pedir('/categories')

export const crearCategoria = (token, categoria) =>
  pedir('/categories', conSesion(token, 'POST', categoria))

// Con id edita el producto; sin id lo crea
export const guardarProducto = (token, id, producto) =>
  id
    ? pedir(`/products/${id}`, conSesion(token, 'PATCH', producto))
    : pedir('/products', conSesion(token, 'POST', producto))
