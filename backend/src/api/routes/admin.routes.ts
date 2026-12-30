// backend/src/api/routes/admin.routes.ts
import { Router } from "express";

import { adminController } from "../controllers/admin.controller.js";

import {
  authenticate,
  requireAdmin,
} from "../middlewares/auth.middleware.js";

const router = Router();

// All administrator endpoints require authentication and ADMIN role.
router.use(authenticate, requireAdmin);

// Dashboard statistics
router.get(
  "/dashboard",
  adminController.getDashboardStats,
);

// Booking history and vehicle reports
router.get(
  "/reports/bookings",
  adminController.getBookingReport,
);

// Employee management
router.get(
  "/employees",
  adminController.getEmployees,
);

router.post(
  "/employees",
  adminController.createEmployee,
);

router.get(
  "/employees/:id",
  adminController.getEmployee,
);

router.patch(
  "/employees/:id",
  adminController.updateEmployee,
);

// Employee account approval/rejection
router.patch(
  "/employees/:id/status",
  adminController.updateApproval,
);

// Employee account activation/deactivation
router.patch(
  "/employees/:id/active",
  adminController.updateActiveStatus,
);

export default router;
