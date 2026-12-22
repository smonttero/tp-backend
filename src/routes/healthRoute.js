import { Router } from "express";
import mongoose from "mongoose";

const router = Router();

// El hosting la consulta para saber si la API está funcionando
router.get("/", (req, res) => {
  const conectada = mongoose.connection.readyState === 1;
  res.status(conectada ? 200 : 503).json({ ok: conectada });
});

// Muestra a quien la abre cómo lo ve la API, para configurar TRUST_PROXY:
// "ip" tiene que ser su IP pública (ver PUBLICAR.md)
router.get("/ip", (req, res) => {
  const reenviadas = (req.headers["x-forwarded-for"] ?? "")
    .split(",")
    .map((ip) => ip.trim())
    .filter(Boolean);

  res.json({ ip: req.ip, recorrido: [...reenviadas, req.socket.remoteAddress] });
});

export default router;
