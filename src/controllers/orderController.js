import * as orderService from "../services/orderService.js";

// Responde con el status del ErrorApp, o 500 si fue un error inesperado
const manejarError = (res, error) => {
  if (error.status) {
    return res.status(error.status).json({ error: error.message });
  }

  console.error(error);
  return res.status(500).json({ error: "Error interno del servidor" });
};

// POST /orders
export const createOrder = async (req, res) => {
  try {
    const pedido = await orderService.createOrder(req.body);
    res.status(201).json(pedido);
  } catch (error) {
    manejarError(res, error);
  }
};

// GET /orders?status=pendiente
export const getOrders = async (req, res) => {
  try {
    const pedidos = await orderService.getAllOrders(req.query.status);
    res.status(200).json(pedidos);
  } catch (error) {
    manejarError(res, error);
  }
};

// GET /orders/:id
export const getOrderById = async (req, res) => {
  try {
    const pedido = await orderService.getOrderById(req.params.id);
    res.status(200).json(pedido);
  } catch (error) {
    manejarError(res, error);
  }
};

// PATCH /orders/:id/status
export const updateOrderStatus = async (req, res) => {
  try {
    const pedido = await orderService.updateOrderStatus(req.params.id, req.body);
    res.status(200).json(pedido);
  } catch (error) {
    manejarError(res, error);
  }
};
