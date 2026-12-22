import { rateLimit } from "express-rate-limit";

// El registro es público: se limita para que no llenen la base de usuarios
export const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Demasiados registros. Probá de nuevo en una hora" },
});
