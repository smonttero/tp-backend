import { rateLimit } from "express-rate-limit";

// Máximo de 10 intentos fallidos de login por IP cada 15 minutos
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Demasiados intentos. Probá de nuevo en 15 minutos" },
});
