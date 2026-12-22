import { Product } from "../models/productModel.js";
import { ErrorApp } from "../utils/ErrorApp.js";
import { redondearA } from "../utils/cantidad.js";

// Suma las cantidades si un mismo producto aparece en varios ítems
const agrupar = (items) => {
  const porProducto = new Map();

  for (const { product, name, quantity } of items) {
    const id = String(product);
    const cantidad = (porProducto.get(id)?.cantidad ?? 0) + quantity;
    porProducto.set(id, { id, name, cantidad: redondearA(cantidad, 3) });
  }

  return [...porProducto.values()];
};

// Suma (o resta, si es negativa) en una sola operación de la base
const mover = (filtro, cantidad) =>
  Product.updateOne(
    filtro,
    [{ $set: { stock: { $round: [{ $add: ["$stock", cantidad] }, 3] } } }],
    { updatePipeline: true }
  );

const devolver = async (grupos) => {
  for (const { id, cantidad } of grupos) {
    await mover({ _id: id }, cantidad);
  }
};

const errorDeStock = async ({ id, name }) => {
  const producto = await Product.findById(id);

  if (!producto) return new ErrorApp(`"${name}" ya no existe`, 400);
  if (producto.stock <= 0) return new ErrorApp(`"${name}" está agotado`, 400);

  const queda = producto.stock.toLocaleString("es-AR");
  return new ErrorApp(`No hay stock suficiente de "${name}": quedan ${queda}`, 400);
};

// Descuenta todos los productos o ninguno. El stock se comprueba en la misma
// operación que lo resta, así dos pedidos a la vez no venden la misma unidad
export const descontarStock = async (items) => {
  const descontados = [];

  try {
    for (const grupo of agrupar(items)) {
      const { matchedCount } = await mover(
        { _id: grupo.id, stock: { $gte: grupo.cantidad } },
        -grupo.cantidad
      );

      if (matchedCount === 0) throw await errorDeStock(grupo);
      descontados.push(grupo);
    }
  } catch (error) {
    await devolver(descontados);
    throw error;
  }
};

export const devolverStock = (items) => devolver(agrupar(items));
