const moneda = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  maximumFractionDigits: 2,
  minimumFractionDigits: 0,
})

export const precio = (numero) => moneda.format(numero)

export const UNIDADES = { unidad: 'unidad', docena: 'docena', kg: 'kg', porcion: 'porción' }

// Lo que se vende por peso se pide de a medio kilo
export const paso = (unit) => (unit === 'kg' ? 0.5 : 1)

export const cantidadTexto = (cantidad, unit) =>
  `${cantidad.toLocaleString('es-AR')} ${unit === 'kg' ? 'kg' : '×'}`

export const enlaceWhatsApp = (numero, pedido) => {
  const lineas = [
    `Hola, soy ${pedido.customerName}. Hice este pedido:`,
    ...pedido.items.map((i) => `• ${cantidadTexto(i.quantity, i.unit)} ${i.name}`),
    `Total: ${precio(pedido.total)}`,
    pedido.notes ? `Nota: ${pedido.notes}` : null,
    `Código: ${pedido._id.slice(-6)}`,
  ]
  return `https://wa.me/${numero}?text=${encodeURIComponent(lineas.filter(Boolean).join('\n'))}`
}
