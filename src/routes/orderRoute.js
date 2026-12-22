import { Router } from "express";
import * as orderController from "../controllers/orderController.js";
import { verifyToken, isAdmin } from "../middleware/verifyToken.js";
import { orderLimiter } from "../middleware/orderLimiter.js";

const router = Router();

router.post("/", orderLimiter, orderController.createOrder);

// Los pedidos tienen nombre y teléfono del cliente: solo los ve un administrador
router.get("/", verifyToken, isAdmin, orderController.getOrders);
router.get("/:id", verifyToken, isAdmin, orderController.getOrderById);
router.patch("/:id/status", verifyToken, isAdmin, orderController.updateOrderStatus);

export default router;
