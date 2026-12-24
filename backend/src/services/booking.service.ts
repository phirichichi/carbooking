// backend/src/services/booking.service.ts
import { prisma } from "../config/database.js";
import {
  bookingDetails,
  bookingRepository,
} from "../repositories/booking.repository.js";
import { ApiError } from "../utils/api-error.js";

import type {
  ApprovalDecisionInput,
  BookingHistoryQuery,
  BookingListQuery,
  BookingReturnInput,
} from "../schemas/booking.schema.js";

export const bookingService = {
  async getRequests(query: BookingListQuery) {
    return bookingRepository.findRequests(query);
  },

  async getHistory(query: BookingHistoryQuery) {
    return bookingRepository.findHistory(query);
  },

  /**
   * Approve or reject a pending booking.
   *
   * Rejection:
   * - Saves the rejection reason.
   * - Records the administrator who rejected it.
   * - Releases the vehicle only when it is still RESERVED
   *   and no other active booking depends on it.
   *
   * Approval:
   * - Requires a starting odometer reading.
   * - Changes the vehicle from RESERVED to BOOKED.
   */
  async decide(
    bookingId: string,
    approverId: string,
    input: ApprovalDecisionInput,
  ) {
    return prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUnique({
        where: { id: bookingId },
        include: {
          vehicle: true,
        },
      });

      if (!booking) {
        throw new ApiError(404, "Booking request not found");
      }

      if (booking.status !== "PENDING") {
        throw new ApiError(
          409,
          "This booking request has already been processed",
        );
      }

      if (input.decision === "APPROVED") {
        if (booking.vehicle.status !== "RESERVED") {
          throw new ApiError(
            409,
            "This vehicle is no longer reserved for this request",
          );
        }

        const conflictingBooking = await tx.booking.findFirst({
          where: {
            id: { not: bookingId },
            vehicleId: booking.vehicleId,
            status: "APPROVED",
            startAt: { lt: booking.endAt },
            endAt: { gt: booking.startAt },
          },
          select: { id: true },
        });

        if (conflictingBooking) {
          throw new ApiError(
            409,
            "This vehicle already has an approved booking during the requested period",
          );
        }

        const vehicleUpdate = await tx.vehicle.updateMany({
          where: {
            id: booking.vehicleId,
            status: "RESERVED",
          },
          data: {
            status: "BOOKED",
          },
        });

        if (vehicleUpdate.count !== 1) {
          throw new ApiError(
            409,
            "The vehicle reservation could not be confirmed",
          );
        }

        const bookingUpdate = await tx.booking.updateMany({
          where: {
            id: bookingId,
            status: "PENDING",
          },
          data: {
            status: "APPROVED",
            startOdometerKm: input.startOdometerKm,
          },
        });

        if (bookingUpdate.count !== 1) {
          throw new ApiError(
            409,
            "This booking request has already been processed",
          );
        }
      } else {
        // The rejection reason is required by the Zod schema.
        const rejectionReason = input.comment.trim();

        if (!rejectionReason) {
          throw new ApiError(
            400,
            "A rejection reason is required",
          );
        }

        // Atomically change only a still-pending booking.
        const bookingUpdate = await tx.booking.updateMany({
          where: {
            id: bookingId,
            status: "PENDING",
          },
          data: {
            status: "REJECTED",
          },
        });

        if (bookingUpdate.count !== 1) {
          throw new ApiError(
            409,
            "This booking request has already been processed",
          );
        }

        // Persist the reason and the administrator identity.
        await tx.bookingApproval.create({
          data: {
            bookingId,
            approverId,
            decision: "REJECTED",
            comment: rejectionReason,
          },
        });

        /*
         * Never change BOOKED to AVAILABLE here.
         *
         * Only release a vehicle that is currently RESERVED.
         * Also ensure no other PENDING or APPROVED booking
         * still depends on this vehicle.
         */
        const otherActiveBooking = await tx.booking.findFirst({
          where: {
            id: { not: bookingId },
            vehicleId: booking.vehicleId,
            status: {
              in: ["PENDING", "APPROVED"],
            },
          },
          select: {
            id: true,
            status: true,
          },
        });

        if (!otherActiveBooking && booking.vehicle.status === "RESERVED") {
          const releaseResult = await tx.vehicle.updateMany({
            where: {
              id: booking.vehicleId,
              status: "RESERVED",
            },
            data: {
              status: "AVAILABLE",
            },
          });

          // A concurrent change must not be overwritten.
          if (releaseResult.count !== 1) {
            throw new ApiError(
              409,
              "The vehicle reservation changed before it could be released. Please refresh and check its status.",
            );
          }
        }
      }

      // Record approval decisions as well.
      if (input.decision === "APPROVED") {
        await tx.bookingApproval.create({
          data: {
            bookingId,
            approverId,
            decision: "APPROVED",
            comment: input.comment?.trim() || null,
          },
        });
      }

      return tx.booking.findUnique({
        where: { id: bookingId },
        include: bookingDetails,
      });
    });
  },

  /**
   * Record the actual return of an approved vehicle.
   * The server calculates the distance travelled.
   */
  async returnBooking(
    bookingId: string,
    adminId: string,
    input: BookingReturnInput,
  ) {
    return prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUnique({
        where: { id: bookingId },
        include: {
          vehicle: true,
        },
      });

      if (!booking) {
        throw new ApiError(404, "Booking not found");
      }

      if (booking.status !== "APPROVED") {
        throw new ApiError(
          409,
          "Only approved bookings can be marked as returned",
        );
      }

      const startingOdometerKm =
        booking.startOdometerKm ?? input.startOdometerKm;

      if (startingOdometerKm == null) {
        throw new ApiError(
          400,
          "A starting odometer reading is required for this booking",
        );
      }

      if (input.endOdometerKm < startingOdometerKm) {
        throw new ApiError(
          400,
          "Ending odometer cannot be lower than starting odometer",
        );
      }

      if (booking.vehicle.status !== "BOOKED") {
        throw new ApiError(
          409,
          "This vehicle is not currently marked as booked",
        );
      }

      const distanceTravelledKm =
        input.endOdometerKm - startingOdometerKm;

      const updatedBooking = await tx.booking.updateMany({
        where: {
          id: bookingId,
          status: "APPROVED",
        },
        data: {
          status: "COMPLETED",
          startOdometerKm: startingOdometerKm,
          endOdometerKm: input.endOdometerKm,
          distanceTravelledKm,
          returnCondition: input.returnCondition,
          returnNotes: input.returnNotes?.trim() || null,
          returnedAt: new Date(),
          returnedById: adminId,
        },
      });

      if (updatedBooking.count !== 1) {
        throw new ApiError(
          409,
          "This booking has already been returned or changed",
        );
      }

      const otherActiveBookings = await tx.booking.findMany({
        where: {
          id: { not: bookingId },
          vehicleId: booking.vehicleId,
          status: {
            in: ["PENDING", "APPROVED"],
          },
        },
        select: {
          status: true,
        },
      });

      const hasApprovedBooking = otherActiveBookings.some(
        (item) => item.status === "APPROVED",
      );

      const hasPendingBooking = otherActiveBookings.some(
        (item) => item.status === "PENDING",
      );

      let nextVehicleStatus:
        | "AVAILABLE"
        | "RESERVED"
        | "BOOKED"
        | "MAINTENANCE";

      if (
        input.returnCondition === "DAMAGED" ||
        input.returnCondition === "NEEDS_MAINTENANCE"
      ) {
        nextVehicleStatus = "MAINTENANCE";
      } else if (hasApprovedBooking) {
        nextVehicleStatus = "BOOKED";
      } else if (hasPendingBooking) {
        nextVehicleStatus = "RESERVED";
      } else {
        nextVehicleStatus = "AVAILABLE";
      }

      await tx.vehicle.updateMany({
        where: {
          id: booking.vehicleId,
          status: "BOOKED",
        },
        data: {
          status: nextVehicleStatus,
        },
      });

      const returnedBooking = await tx.booking.findUnique({
        where: { id: bookingId },
        include: bookingDetails,
      });

      return {
        booking: returnedBooking,
        distanceTravelledKm,
      };
    });
  },
};
