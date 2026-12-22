import { rateLimit } from "express-rate-limit";

// El alta de pedidos es pública: se limita para que no llenen la base
export const orderLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Demasiados pedidos. Probá de nuevo en 15 minutos" },
});
