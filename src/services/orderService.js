import mongoose from "mongoose";
import { Order, ESTADOS } from "../models/orderModel.js";
import { Product } from "../models/productModel.js";
import { ErrorApp } from "../utils/ErrorApp.js";
import { esCantidadValida, redondearA } from "../utils/cantidad.js";
import { descontarStock, devolverStock } from "./stockService.js";

const MAX_ITEMS = 50;
const MAX_CANTIDAD = 1000;

const validarId = (id) => {
  if (!mongoose.isValidObjectId(id)) {
    throw new ErrorApp("El id no es válido", 400);
  }
};

const validarEstado = (estado) => {
  if (!ESTADOS.includes(estado)) {
    throw new ErrorApp(`El estado debe ser: ${ESTADOS.join(", ")}`, 400);
  }
};

// Arma los ítems con los datos de la base. Del cliente solo se toman
// el id del producto y la cantidad: nunca el precio
const armarItems = async (items) => {
  if (!Array.isArray(items) || items.length === 0) {
    throw new ErrorApp("El pedido debe tener al menos un producto", 400);
  }

  if (items.length > MAX_ITEMS) {
    throw new ErrorApp(`El pedido admite hasta ${MAX_ITEMS} productos`, 400);
  }

  if (!items.every((item) => mongoose.isValidObjectId(item?.product))) {
    throw new ErrorApp("El id de un producto no es válido", 400);
  }

  const productos = await Product.find({
    _id: { $in: items.map((item) => item.product) },
  });
  const porId = new Map(productos.map((p) => [p.id, p]));

  return items.map(({ product, quantity }) => {
    const producto = porId.get(String(product).toLowerCase());

    if (!producto) {
      throw new ErrorApp("Uno de los productos no existe", 400);
    }

    if (!producto.isAvailable) {
      throw new ErrorApp(`"${producto.name}" no está disponible`, 400);
    }

    const cantidadValida =
      typeof quantity === "number" &&
      quantity > 0 &&
      quantity <= MAX_CANTIDAD &&
      esCantidadValida(quantity, producto.unit);

    if (!cantidadValida) {
      throw new ErrorApp(`La cantidad de "${producto.name}" no es válida`, 400);
    }

    return {
      product: producto._id,
      name: producto.name,
      unit: producto.unit,
      unitPrice: producto.price,
      quantity,
    };
  });
};

// POST: crea un pedido y descuenta su stock
export const createOrder = async (data) => {
  const { customerName, phone, notes, items } = data ?? {};
  const itemsDelPedido = await armarItems(items);
  const total = redondearA(
    itemsDelPedido.reduce((suma, i) => suma + i.unitPrice * i.quantity, 0),
    2
  );
  const pedido = new Order({
    customerName,
    phone,
    notes,
    items: itemsDelPedido,
    total,
    stockDeducted: true,
  });

  try {
    // Se valida antes de tocar el stock
    await pedido.validate();
  } catch (error) {
    if (error.name === "ValidationError") {
      const mensajes = Object.values(error.errors).map((e) => e.message);
      throw new ErrorApp(mensajes.join(", "), 400);
    }

    throw error;
  }

  await descontarStock(itemsDelPedido);

  try {
    return await pedido.save();
  } catch (error) {
    await devolverStock(itemsDelPedido);
    throw error;
  }
};

// GET: pedidos del más nuevo al más viejo, con filtro opcional por estado
export const getAllOrders = async (status) => {
  if (status !== undefined) validarEstado(status);

  return await Order.find(status ? { status } : {}).sort({ createdAt: -1 });
};

// GET: un pedido por id
export const getOrderById = async (id) => {
  validarId(id);

  const pedido = await Order.findById(id);

  if (!pedido) {
    throw new ErrorApp("Pedido no encontrado", 404);
  }

  return pedido;
};

// PATCH: cambia el estado de un pedido. Cancelarlo devuelve el stock
// y reactivarlo lo vuelve a descontar
export const updateOrderStatus = async (id, data) => {
  validarId(id);
  const { status } = data ?? {};
  validarEstado(status);

  const anterior = await getOrderById(id);
  if (anterior.status === status) return anterior;

  const reactivar = anterior.status === "cancelado";
  const cancelar = status === "cancelado";

  if (reactivar) await descontarStock(anterior.items);

  let pedido;
  try {
    // Solo cambia si nadie lo modificó desde que se leyó
    pedido = await Order.findOneAndUpdate(
      { _id: id, status: anterior.status },
      {
        status,
        ...(reactivar && { stockDeducted: true }),
        ...(cancelar && { stockDeducted: false }),
      },
      { returnDocument: "after" }
    );
  } catch (error) {
    if (reactivar) await devolverStock(anterior.items);
    throw error;
  }

  if (!pedido) {
    if (reactivar) await devolverStock(anterior.items);
    throw new ErrorApp("El pedido cambió mientras tanto. Actualizá la lista", 409);
  }

  if (cancelar && anterior.stockDeducted) await devolverStock(anterior.items);

  return pedido;
};
