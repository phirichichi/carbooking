// backend/src/api/routes/vehicle.routes.ts
import { Router } from "express";

import { vehicleController } from "../controllers/vehicle.controller.js";

import {
  authenticate,
  requireAdmin,
} from "../middlewares/auth.middleware.js";

const router = Router();

// All existing vehicle management endpoints are admin-only.
router.use(authenticate, requireAdmin);

// Get all vehicles
router.get(
  "/",
  vehicleController.getAll,
);

// Get a specific vehicle
router.get(
  "/:id",
  vehicleController.getOne,
);

// Add a vehicle
router.post(
  "/",
  vehicleController.create,
);

// Update a vehicle
router.patch(
  "/:id",
  vehicleController.update,
);

export default router;
