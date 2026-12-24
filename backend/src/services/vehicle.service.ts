// backend/src/services/vehicle.service.ts
import { vehicleRepository } from "../repositories/vehicle.repository.js";
import { ApiError } from "../utils/api-error.js";
import type { CreateVehicleInput, UpdateVehicleInput } from "../schemas/vehicle.schema.js";
import { prisma } from "../config/database.js";

function isPrismaError(error: unknown, code: string): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === code
  );
}

export const vehicleService = {
  async getVehicles() {
    return vehicleRepository.findAll();
  },

  async getVehicle(id: string) {
    const vehicle = await vehicleRepository.findById(id);

    if (!vehicle) {
      throw new ApiError(404, "Vehicle not found");
    }

    return vehicle;
  },

  async createVehicle(input: CreateVehicleInput) {
    try {
      return await vehicleRepository.create(input);
    } catch (error) {
      if (isPrismaError(error, "P2002")) {
        throw new ApiError(409, "A vehicle with this registration number already exists");
      }

      throw error;
    }
  },

  async updateVehicle(id: string, input: UpdateVehicleInput) {
    const existingVehicle = await vehicleRepository.findById(id);

if (!existingVehicle) {
  throw new ApiError(404, "Vehicle not found");
}

if (
  input.status !== undefined &&
  input.status !== existingVehicle.status
) {
  const activeBooking = await prisma.booking.findFirst({
    where: {
      vehicleId: id,
      status: {
        in: ["PENDING", "APPROVED"],
      },
    },
    select: {
      id: true,
    },
  });

  if (activeBooking) {
    throw new ApiError(
      409,
      "This vehicle has an active reservation. Resolve its booking before changing its status.",
    );
  }
}
    try {
      return await vehicleRepository.update(id, input);
    } catch (error) {
      if (isPrismaError(error, "P2025")) {
        throw new ApiError(404, "Vehicle not found");
      }

      if (isPrismaError(error, "P2002")) {
        throw new ApiError(409, "A vehicle with this registration number already exists");
      }

      throw error;
    }
  },
};
