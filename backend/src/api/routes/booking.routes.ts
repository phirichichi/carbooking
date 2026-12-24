// backend/src/api/routes/booking.routes.ts
import { Router } from "express";

import { bookingController } from "../controllers/booking.controller.js";

import {
  authenticate,
  requireAdmin,
} from "../middlewares/auth.middleware.js";

const router = Router();

// All booking administration endpoints require an authenticated admin.
router.use(authenticate, requireAdmin);

// Active bookings: pending requests and approved bookings awaiting return.
router.get(
  "/requests",
  bookingController.getRequests,
);

// Booking history: completed, rejected, and cancelled bookings.
router.get(
  "/history",
  bookingController.getHistory,
);

// Record the actual return of an approved vehicle.
router.patch(
  "/:id/return",
  bookingController.returnBooking,
);

// Approve or reject a pending booking.
router.patch(
  "/:id/decision",
  bookingController.decide,
);

export default router;
