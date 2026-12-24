// backend/src/services/admin.service.ts
import bcrypt from "bcryptjs";

import { Prisma } from "../generated/prisma/client.js";

import { userRepository } from "../repositories/user.repository.js";
import { vehicleRepository } from "../repositories/vehicle.repository.js";
import { bookingRepository } from "../repositories/booking.repository.js";

import { ApiError } from "../utils/api-error.js";
import type {
  BookingHistoryQuery,
} from "../schemas/booking.schema.js";

import type {
  CreateEmployeeInput,
  EmployeeListInput,
  UpdateEmployeeInput,
} from "../schemas/admin.schema.js";

function isUniqueConstraintError(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  );
}

async function getEmployeeOrThrow(id: string) {
  const employee = await userRepository.findEmployeeById(id);

  if (!employee) {
    throw new ApiError(404, "Employee account not found");
  }

  if (employee.isPermanentAdmin) {
    throw new ApiError(
      403,
      "The permanent administrator account cannot be modified here",
    );
  }

  return employee;
}

export const adminService = {
  async getDashboardStats() {
    const [
      employeeStats,
      vehicleStats,
      bookingStats,
    ] = await Promise.all([
      userRepository.getDashboardCounts(),
      vehicleRepository.getDashboardCounts(),
      bookingRepository.getDashboardCounts(),
    ]);

    return {
      employees: employeeStats.totalEmployees,
      activeEmployees: employeeStats.activeEmployees,

      vehicles: vehicleStats.totalVehicles,
      availableVehicles: vehicleStats.availableVehicles,

      bookings: bookingStats.totalBookings,
      pendingBookingRequests: bookingStats.pendingBookingRequests,

      pendingEmployeeApprovals:
        employeeStats.pendingEmployeeApprovals,

      pendingApprovals:
        employeeStats.pendingEmployeeApprovals +
        bookingStats.pendingBookingRequests,
    };
  },

  async getEmployees(query: EmployeeListInput) {
    return userRepository.findEmployees(query);
  },

  async getEmployee(id: string) {
    return getEmployeeOrThrow(id);
  },

  // Accounts made by an administrator are approved straight away.
  async createEmployee({ password, ...details }: CreateEmployeeInput) {
    const passwordHash = await bcrypt.hash(password, 12);

    try {
      return await userRepository.createEmployee(
        { ...details, passwordHash },
        "APPROVED",
      );
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        throw new ApiError(
          409,
          "An account with this email address already exists",
        );
      }

      throw error;
    }
  },

  async updateEmployee(
    id: string,
    input: UpdateEmployeeInput,
  ) {
    await getEmployeeOrThrow(id);

    try {
      return await userRepository.updateEmployee(id, input);
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        throw new ApiError(
          409,
          "An account with this email address already exists",
        );
      }

      throw error;
    }
  },

  async updateApproval(
    id: string,
    accountStatus: "APPROVED" | "REJECTED",
  ) {
    const employee = await getEmployeeOrThrow(id);

    if (employee.accountStatus !== "PENDING") {
      throw new ApiError(
        409,
        "Only pending employee accounts can be approved or rejected",
      );
    }

    return userRepository.updateEmployeeApproval(id, accountStatus);
  },

  async getBookingReport(query: BookingHistoryQuery) {
  const bookings = await bookingRepository.findHistoryReport(query);

  const completedBookings = bookings.filter(
    (booking) => booking.status === "COMPLETED",
  );

  const totalDistanceKm = completedBookings.reduce(
    (total, booking) => total + (booking.distanceTravelledKm ?? 0),
    0,
  );

  const vehicleMap = new Map<
    string,
    {
      vehicle: (typeof bookings)[number]["vehicle"];
      tripCount: number;
      totalDistanceKm: number;
    }
  >();

  for (const booking of completedBookings) {
    const vehicleId = booking.vehicleId;
    const existing = vehicleMap.get(vehicleId);

    if (existing) {
      existing.tripCount += 1;
      existing.totalDistanceKm += booking.distanceTravelledKm ?? 0;
    } else {
      vehicleMap.set(vehicleId, {
        vehicle: booking.vehicle,
        tripCount: 1,
        totalDistanceKm: booking.distanceTravelledKm ?? 0,
      });
    }
  }

  return {
    generatedAt: new Date().toISOString(),

    filters: {
      vehicleId: query.vehicleId ?? null,
      status: query.status ?? null,
      startDate: query.startDate?.toISOString() ?? null,
      endDate: query.endDate?.toISOString() ?? null,
    },

    summary: {
      totalRecords: bookings.length,
      completedTrips: completedBookings.length,
      rejectedBookings: bookings.filter(
        (booking) => booking.status === "REJECTED",
      ).length,
      cancelledBookings: bookings.filter(
        (booking) => booking.status === "CANCELLED",
      ).length,
      totalDistanceKm,
    },

    vehicles: Array.from(vehicleMap.values()).sort(
      (a, b) => b.totalDistanceKm - a.totalDistanceKm,
    ),

    bookings,
  };
},

  async updateActiveStatus(id: string, isActive: boolean) {
    await getEmployeeOrThrow(id);

    return userRepository.updateEmployeeActiveStatus(id, isActive);
  },
};
