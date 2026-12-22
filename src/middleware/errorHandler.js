// Responde en JSON cualquier error que llegue hasta Express
export const errorHandler = (error, req, res, next) => {
  if (res.headersSent) return next(error);

  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ error: "El JSON enviado no es válido" });
  }

  const status = error.status ?? 500;

  if (status >= 500) {
    console.error(error);
    return res.status(status).json({ error: "Error interno del servidor" });
  }

  return res.status(status).json({ error: "La petición no es válida" });
};
