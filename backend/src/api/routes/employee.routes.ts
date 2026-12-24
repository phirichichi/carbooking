// backend/src/api/routes/employee.routes.ts
import { Router } from "express";

import { employeeController } from "../controllers/employee.controller.js";
import { authenticate, requireEmployee } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(authenticate, requireEmployee);

router.get("/dashboard", employeeController.dashboard);

router.get("/profile", employeeController.getProfile);
router.patch("/profile", employeeController.updateProfile);
router.patch("/profile/password", employeeController.changePassword);

router.get("/vehicles", employeeController.getVehicles);

router.get("/bookings", employeeController.getBookings);
router.get("/bookings/:id", employeeController.getBooking);
router.post("/bookings", employeeController.createBooking);
router.patch("/bookings/:id/cancel", employeeController.cancelBooking);

export default router;