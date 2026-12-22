import mongoose from "mongoose";

export const ESTADOS = ["pendiente", "listo", "entregado", "cancelado"];

// Nombre, unidad y precio se copian del producto: si después cambia el precio,
// los pedidos ya hechos conservan el que vio el cliente
const itemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    name: { type: String, required: true },
    unit: { type: String, required: true },
    unitPrice: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    customerName: {
      type: String,
      required: [true, "El nombre es obligatorio"],
      minLength: [3, "El nombre es demasiado corto"],
      maxLength: [60, "El nombre no puede tener más de 60 caracteres"],
      trim: true,
    },

    phone: {
      type: String,
      required: [true, "El teléfono es obligatorio"],
      maxLength: [20, "El teléfono no puede tener más de 20 caracteres"],
      // entre 6 y 15 dígitos, con espacios, guiones o paréntesis en el medio
      match: [
        /^\+?(?:[\s()-]*\d){6,15}$/,
        "El teléfono no tiene un formato válido",
      ],
      trim: true,
    },

    notes: {
      type: String,
      maxLength: [200, "La nota no puede tener más de 200 caracteres"],
      trim: true,
    },

    items: [itemSchema],

    total: { type: Number, required: true, min: 0 },

    // Indica si las cantidades de este pedido están restadas del stock,
    // para no devolver dos veces ni devolver lo que nunca se restó
    stockDeducted: { type: Boolean, default: false },

    status: {
      type: String,
      enum: {
        values: ESTADOS,
        message: `El estado debe ser: ${ESTADOS.join(", ")}`,
      },
      default: "pendiente",
    },
  },
  { timestamps: true }
);

export const Order = mongoose.model("Order", orderSchema);
