// backend/src/main.ts
import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import authRoutes from "./api/routes/auth.routes.js";
import vehicleRoutes from "./api/routes/vehicle.routes.js";
import bookingRoutes from "./api/routes/booking.routes.js";
import { ApiError } from "./utils/api-error.js";
import adminRoutes from "./api/routes/admin.routes.js";
import employeeRoutes from "./api/routes/employee.routes.js";

dotenv.config({ path: "../.env" });

const app = express();

// 1. Security middleware
app.use(helmet());

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

// 2. Request parsing middleware
// These MUST run before the API routes.
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

// 3. HTTP request logging
app.use(morgan("dev"));

// 4. Health check
app.get("/api/health", (_req, res) => {
  res.status(200).json({
    status: "success",
    message: "CarBooking API is running",
    service: "carbooking-backend",
  });
});

// 5. API routes
app.use("/api/auth", authRoutes);
app.use("/api/vehicles", vehicleRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/employees", employeeRoutes);

// 6. Handle unknown API endpoints
app.use((_req, _res, next) => {
  next(new ApiError(404, "API endpoint not found"));
});
 
// 7. Global error handler
app.use(
  (
    error: unknown,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction,
  ) => {
    if (error instanceof ApiError) {
      return res.status(error.statusCode).json({
        status: "error",
        message: error.message,
      });
    }

    if (error instanceof Error && error.name === "ZodError") {
      return res.status(400).json({
        status: "error",
        message: "Invalid request data",
      });
    }

    console.error("Unhandled API error:", error);

    return res.status(500).json({
      status: "error",
      message: "An unexpected server error occurred",
    });
  },
);

export default app;
