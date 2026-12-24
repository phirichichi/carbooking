// backend/src/api/controllers/employee.controller.ts
import type { NextFunction, Response } from "express";

import {
  employeeBookingIdSchema,
  employeeBookingListSchema,
  employeeBookingSchema,
  employeePasswordSchema,
  employeeProfileUpdateSchema,
} from "../../schemas/employee.schema.js";

import { employeeService } from "../../services/employee.service.js";
import type { AuthenticatedRequest } from "../middlewares/auth.middleware.js";

function getUserId(req: AuthenticatedRequest): string {
  if (!req.userId) {
    throw new Error("Authenticated user ID is missing");
  }

  return req.userId;
}

export const employeeController = {
  async dashboard(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data = await employeeService.getDashboard(getUserId(req));

      res.status(200).json({
        status: "success",
        data,
      });
    } catch (error) {
      next(error);
    }
  },

  async getProfile(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const profile = await employeeService.getProfile(getUserId(req));

      res.status(200).json({
        status: "success",
        data: { profile },
      });
    } catch (error) {
      next(error);
    }
  },

  async updateProfile(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const input = employeeProfileUpdateSchema.parse(req.body);

      const profile = await employeeService.updateProfile(
        getUserId(req),
        input,
      );

      res.status(200).json({
        status: "success",
        message: "Profile updated successfully",
        data: { profile },
      });
    } catch (error) {
      next(error);
    }
  },

  async changePassword(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const input = employeePasswordSchema.parse(req.body);

      const result = await employeeService.changePassword(
        getUserId(req),
        input,
      );

      res.status(200).json({
        status: "success",
        message: result.message,
      });
    } catch (error) {
      next(error);
    }
  },

  async getVehicles(_req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const vehicles = await employeeService.getVehicles();

      res.status(200).json({
        status: "success",
        data: { vehicles },
      });
    } catch (error) {
      next(error);
    }
  },

  async getBookings(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const query = employeeBookingListSchema.parse(req.query);

      const result = await employeeService.getBookings(
        getUserId(req),
        query,
      );

      res.status(200).json({
        status: "success",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },

  async getBooking(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = employeeBookingIdSchema.parse(req.params);

      const booking = await employeeService.getBooking(
        getUserId(req),
        id,
      );

      res.status(200).json({
        status: "success",
        data: { booking },
      });
    } catch (error) {
      next(error);
    }
  },

  async createBooking(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const input = employeeBookingSchema.parse(req.body);

      const booking = await employeeService.createBooking(
        getUserId(req),
        input,
      );

      res.status(201).json({
        status: "success",
        message: "Vehicle request submitted successfully",
        data: { booking },
      });
    } catch (error) {
      next(error);
    }
  },

  async cancelBooking(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = employeeBookingIdSchema.parse(req.params);

      const booking = await employeeService.cancelBooking(
        getUserId(req),
        id,
      );

      res.status(200).json({
        status: "success",
        message: "Booking request cancelled successfully",
        data: { booking },
      });
    } catch (error) {
      next(error);
    }
  },
};