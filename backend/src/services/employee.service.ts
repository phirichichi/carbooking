// backend/src/services/employee.service.ts
import bcrypt from "bcryptjs";

import { employeeRepository } from "../repositories/employee.repository.js";
import type {
  EmployeeBookingInput,
  EmployeeBookingListQuery,
  EmployeePasswordInput,
  EmployeeProfileUpdateInput,
} from "../schemas/employee.schema.js";
import { ApiError } from "../utils/api-error.js";

function isPrismaError(error: unknown, code: string): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === code
  );
}

export const employeeService = {
  async getDashboard(userId: string) {
    return employeeRepository.getDashboard(userId);
  },

  async getProfile(userId: string) {
    const profile = await employeeRepository.getProfile(userId);

    if (!profile) {
      throw new ApiError(404, "Employee profile not found");
    }

    return profile;
  },

  async updateProfile(
    userId: string,
    input: EmployeeProfileUpdateInput,
  ) {
    try {
      return await employeeRepository.updateProfile(userId, input);
    } catch (error) {
      if (isPrismaError(error, "P2002")) {
        throw new ApiError(409, "This email address is already in use");
      }

      throw error;
    }
  },

  async changePassword(userId: string, input: EmployeePasswordInput) {
    const account =
      await employeeRepository.getProfileWithPassword(userId);

    if (!account) {
      throw new ApiError(404, "Employee account not found");
    }

    const validPassword = await bcrypt.compare(
      input.currentPassword,
      account.passwordHash,
    );

    if (!validPassword) {
      throw new ApiError(400, "Your current password is incorrect");
    }

    const passwordHash = await bcrypt.hash(input.newPassword, 12);

    await employeeRepository.updatePassword(userId, passwordHash);

    return { message: "Password updated successfully" };
  },

  async getVehicles() {
    return employeeRepository.getVehicles();
  },

  async getBookings(
    userId: string,
    query: EmployeeBookingListQuery,
  ) {
    return employeeRepository.getBookings(userId, query);
  },

  async getBooking(userId: string, bookingId: string) {
    const booking = await employeeRepository.getBooking(
      userId,
      bookingId,
    );

    if (!booking) {
      throw new ApiError(404, "Booking not found");
    }

    return booking;
  },

  async createBooking(userId: string, input: EmployeeBookingInput) {
    if (input.startAt <= new Date()) {
      throw new ApiError(400, "Booking start time must be in the future");
    }

    try {
      const booking = await employeeRepository.createBooking(
        userId,
        input,
      );

      if (!booking) {
        throw new ApiError(
          409,
          "This vehicle is not available for booking",
        );
      }

      return booking;
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === "PASSENGER_CAPACITY_EXCEEDED") {
          throw new ApiError(
            400,
            "The number of passengers exceeds this vehicle's capacity",
          );
        }

        if (error.message === "VEHICLE_BOOKING_CONFLICT") {
          throw new ApiError(
            409,
            "This vehicle already has an approved booking during that period",
          );
        }
      }

      throw error;
    }
  },

  async cancelBooking(userId: string, bookingId: string) {
    try {
      const booking = await employeeRepository.cancelBooking(
        userId,
        bookingId,
      );

      if (!booking) {
        throw new ApiError(404, "Booking not found");
      }

      return booking;
    } catch (error) {
      if (
        error instanceof Error &&
        error.message === "BOOKING_CANNOT_BE_CANCELLED"
      ) {
        throw new ApiError(
          409,
          "Only pending booking requests can be cancelled. Approved bookings remain active until the vehicle is returned.",
        );
      }

      throw error;
    }
  },
};
