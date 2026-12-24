// backend/src/api/controllers/booking.controller.ts
import type { NextFunction, Response } from "express";

import {
  approvalDecisionSchema,
  bookingHistoryQuerySchema,
  bookingIdSchema,
  bookingListQuerySchema,
  bookingReturnSchema,
} from "../../schemas/booking.schema.js";

import { bookingService } from "../../services/booking.service.js";
import { ApiError } from "../../utils/api-error.js";
import type { AuthenticatedRequest } from "../middlewares/auth.middleware.js";

export const bookingController = {
  /**
   * Get active admin bookings:
   * PENDING and APPROVED.
   */
  async getRequests(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const query = bookingListQuerySchema.parse(req.query);
      const result = await bookingService.getRequests(query);

      res.status(200).json({
        status: "success",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Get completed, rejected, and cancelled bookings.
   */
  async getHistory(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const query = bookingHistoryQuerySchema.parse(req.query);
      const result = await bookingService.getHistory(query);

      res.status(200).json({
        status: "success",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Approve or reject a booking.
   * Approval requires startOdometerKm.
   */
  async decide(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const { id } = bookingIdSchema.parse(req.params);
      const input = approvalDecisionSchema.parse(req.body);

      if (!req.userId) {
        throw new ApiError(401, "Authenticated user ID is missing");
      }

      const booking = await bookingService.decide(
        id,
        req.userId,
        input,
      );

      res.status(200).json({
        status: "success",
        message: `Booking ${input.decision.toLowerCase()} successfully`,
        data: { booking },
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Mark an approved booking as returned.
   */
  async returnBooking(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const { id } = bookingIdSchema.parse(req.params);
      const input = bookingReturnSchema.parse(req.body);

      if (!req.userId) {
        throw new ApiError(401, "Authenticated user ID is missing");
      }

      const result = await bookingService.returnBooking(
        id,
        req.userId,
        input,
      );

      res.status(200).json({
        status: "success",
        message: "Vehicle return recorded successfully",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },
};
