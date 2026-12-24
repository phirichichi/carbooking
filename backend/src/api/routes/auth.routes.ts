//backend/src/api/routes/auth.routes.ts

import { Router } from "express";

import { authController } from "../controllers/auth.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = Router();

// Public authentication routes
router.post("/register", authController.register);
router.post("/login", authController.login);

// Protected authentication routes
router.get("/me", authenticate, authController.me);

export default router;
