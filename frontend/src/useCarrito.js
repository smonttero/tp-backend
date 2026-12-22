import { useEffect, useState } from 'react'
import { paso } from './formato.js'

const CLAVE = 'carrito'
const MAXIMO = 1000

const tope = (producto) => Math.min(producto.stock, MAXIMO)

const leer = () => {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE))
    return guardado && typeof guardado === 'object' ? guardado : {}
  } catch {
    return {}
  }
}

// Guarda solo { idProducto: cantidad }. Nombre y precio salen siempre
// del catálogo actual, para no mostrar precios viejos
export const useCarrito = (productos) => {
  const [cantidades, setCantidades] = useState(leer)

  useEffect(() => {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(cantidades))
    } catch {
      // sin almacenamiento el carrito dura mientras la página esté abierta
    }
  }, [cantidades])

  const items = productos
    .filter((p) => p.stock > 0 && cantidades[p._id] > 0)
    // el stock pudo bajar desde que se agregó
    .map((producto) => ({ producto, cantidad: Math.min(cantidades[producto._id], tope(producto)) }))

  const total = items.reduce((suma, i) => suma + i.producto.price * i.cantidad, 0)

  const cambiar = (producto, sentido) =>
    setCantidades((actual) => {
      const enCarrito = Math.min(actual[producto._id] || 0, tope(producto))
      const nueva = Math.min(enCarrito + sentido * paso(producto.unit), tope(producto))
      const siguiente = { ...actual, [producto._id]: nueva }
      if (nueva <= 0) delete siguiente[producto._id]
      return siguiente
    })

  const cantidadDe = (id) => items.find((i) => i.producto._id === id)?.cantidad

  return { cantidadDe, items, total, cambiar, vaciar: () => setCantidades({}) }
}
