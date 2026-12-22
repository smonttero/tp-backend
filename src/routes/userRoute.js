import { Router } from "express";
import * as userController from "../controllers/userController.js";
import { loginLimiter } from "../middleware/loginLimiter.js";
import { registerLimiter } from "../middleware/registerLimiter.js";

const router = Router();

router.post("/", registerLimiter, userController.createUser);
router.post("/login", loginLimiter, userController.loginUser);

export default router;
